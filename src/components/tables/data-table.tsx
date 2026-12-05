
"use client";

import type { ReactNode, ChangeEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { type DataTableFeatures } from "@/components/tables/data-table-features"

import {
    useTable,
    type ColumnDef,
    type RowData,
    type SortingState,
} from "@tanstack/react-table";

import { features } from "./data-table-features";

import AxiosInstance from "@/lib/axios";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";

import {
    ChevronDown,
    ChevronUp,
    ChevronsUpDown,
    RefreshCw,
} from "lucide-react";

// API response
interface ApiResponse<TData> {
    results: TData[];
    total: number;
    skip: number;
    limit: number;
    scroll: boolean;
}

// Pagination
interface PaginationState {
    total: number;
    skip: number;
    limit: number;
    scroll: boolean;
}

// Component props
interface DataTableProps<TData extends RowData> {
    columns: ColumnDef<DataTableFeatures, any>[];
    url: string;
    pageSize?: number;
    actions?: (row: TData) => ReactNode;
    refreshKey?: number;
}

export function DataTable<TData extends RowData>({
    columns,
    url,
    pageSize = 10,
    actions,
    refreshKey = 0,
}: DataTableProps<TData>) {

    console.log("columns : ", columns)

    const [data, setData] = useState<TData[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [sorting, setSorting] = useState<SortingState>([]);

    // Internal refresh counter (used for retry/manual refresh)
    const [reloadVersion, setReloadVersion] = useState(0);

    const [pagination, setPagination] = useState<PaginationState>({
        total: 0,
        skip: 0,
        limit: pageSize,
        scroll: false,
    });

    // Current page
    const currentPage =
        Math.floor(pagination.skip / pagination.limit) + 1;

    const totalPages = Math.ceil(
        pagination.total / pagination.limit
    );

    // Refresh handler
    const refresh = useCallback(() => {
        setReloadVersion((prev) => prev + 1);
    }, []);

    // Fetch data
    const loadData = useCallback(async (signal: AbortSignal) => {
        setLoading(true);
        setError(null);

        try {
            const response = await AxiosInstance.get<ApiResponse<TData>>(
                url,
                {
                    params: {
                        skip: pagination.skip,
                        limit: pagination.limit,
                    },
                    signal,
                }
            );

            if (signal.aborted) return;

            const responseData = response.data;
            const results = responseData.results ?? [];
            const total = Number(responseData.total ?? 0);

            // Handle deletion of the last record on the current page
            if (
                pagination.skip > 0 &&
                pagination.skip >= total
            ) {
                const lastPageSkip = Math.max(
                    0,
                    Math.floor(Math.max(total - 1, 0) / pagination.limit) *
                    pagination.limit
                );

                setPagination((prev) => ({
                    ...prev,
                    total,
                    skip: lastPageSkip,
                }));

                setData([]);
                return;
            }

            setData(results);

            setPagination((prev) => ({
                ...prev,
                total,
                scroll: responseData.scroll ?? false,
            }));

        } catch (err) {
            if (signal.aborted) return;

            console.error("Error loading DataTable:", err);

            setError("Unable to load data. Please try again.");
            setData([]);

        } finally {
            if (!signal.aborted) {
                setLoading(false);
            }
        }
    }, [url, pagination.skip, pagination.limit]);

    // Fetch whenever pagination, URL or refresh changes
    useEffect(() => {
        const controller = new AbortController();

        loadData(controller.signal);

        return () => controller.abort();

    }, [loadData, refreshKey, reloadVersion]);

    // Pagination handlers
    const handlePrevious = () => {
        setPagination((prev) => ({
            ...prev,
            skip: Math.max(0, prev.skip - prev.limit),
        }));
    };

    const handleNext = () => {
        setPagination((prev) => ({
            ...prev,
            skip: prev.skip + prev.limit,
        }));
    };

    const handlePageSizeChange = (
        event: ChangeEvent<HTMLSelectElement>
    ) => {
        const limit = Number(event.target.value);

        setPagination((prev) => ({
            ...prev,
            skip: 0,
            limit,
        }));
    };

    // TanStack Table
    const table = useTable({
        features,
        data,
        columns,

        state: {
            sorting,
        },

        onSortingChange: setSorting,

        manualPagination: true,
        rowCount: pagination.total,
    });

    console.log("table.getHeaderGroups() : ", table.getHeaderGroups())

    return (
        <div className="space-y-4">

            {/* Data Table */}
            <div className="overflow-hidden rounded-md border">

                <Table>

                    {/* Table Header */}
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>

                                {headerGroup.headers.map((header) => {
                                    const sorted = header.column.getIsSorted();
                                    const canSort = header.column.getCanSort();

                                    return (
                                        <TableHead key={header.id}>
                                            {header.isPlaceholder ? null : (
                                                <div
                                                    className={`flex items-center gap-2 ${canSort
                                                        ? "cursor-pointer select-none"
                                                        : ""
                                                        }`}
                                                    onClick={
                                                        canSort
                                                            ? header.column.getToggleSortingHandler()
                                                            : undefined
                                                    }
                                                >
                                                    <table.FlexRender header={header} />

                                                    {canSort && (
                                                        <>
                                                            {sorted === "asc" && (
                                                                <ChevronUp className="h-4 w-4" />
                                                            )}

                                                            {sorted === "desc" && (
                                                                <ChevronDown className="h-4 w-4" />
                                                            )}

                                                            {!sorted && (
                                                                <ChevronsUpDown className="h-4 w-4 opacity-50" />
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </TableHead>
                                    );
                                })}

                                {/* Actions Header */}
                                {actions && (
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                )}

                            </TableRow>
                        ))}
                    </TableHeader>

                    {/* Table Body */}
                    <TableBody>

                        {loading ? (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length + (actions ? 1 : 0)}
                                    className="h-24 text-center"
                                >
                                    <div className="flex items-center justify-center gap-2">
                                        <RefreshCw className="h-4 w-4 animate-spin" />
                                        Loading...
                                    </div>
                                </TableCell>
                            </TableRow>

                        ) : error ? (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length + (actions ? 1 : 0)}
                                    className="h-24 text-center"
                                >
                                    <div className="flex flex-col items-center gap-2">
                                        <span className="text-destructive">
                                            {error}
                                        </span>

                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={refresh}
                                        >
                                            Retry
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>

                        ) : table.getRowModel().rows.length > 0 ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={
                                        row.getIsSelected() && "selected"
                                    }
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            <table.FlexRender cell={cell} />
                                        </TableCell>
                                    ))}

                                    {/* Row Actions */}
                                    {actions && (
                                        <TableCell className="text-right">
                                            {actions(row.original)}
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))

                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length + (actions ? 1 : 0)}
                                    className="h-24 text-center"
                                >
                                    No results found.
                                </TableCell>
                            </TableRow>
                        )}

                    </TableBody>

                </Table>

            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">

                {/* Record Information */}
                <div className="text-sm text-muted-foreground">
                    Showing{" "}
                    {pagination.total === 0 ? 0 : pagination.skip + 1}
                    {" - "}
                    {Math.min(
                        pagination.skip + data.length,
                        pagination.total
                    )}
                    {" of "}
                    {pagination.total} records
                </div>

                {/* Pagination Actions */}
                <div className="flex items-center gap-3">

                    {/* Refresh */}
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={refresh}
                        disabled={loading}
                        title="Refresh table"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${loading ? "animate-spin" : ""
                                }`}
                        />
                    </Button>

                    {/* Page Size */}
                    <div className="flex items-center gap-2">
                        <span className="text-sm whitespace-nowrap">
                            Rows per page
                        </span>

                        <select
                            value={pagination.limit}
                            onChange={handlePageSizeChange}
                            className="h-9 rounded-md border bg-background px-2 text-sm"
                        >
                            {[10, 20, 50, 100].map((size) => (
                                <option key={size} value={size}>
                                    {size}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Page Number */}
                    <span className="text-sm whitespace-nowrap">
                        Page {currentPage} of {totalPages || 1}
                    </span>

                    {/* Previous */}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handlePrevious}
                        disabled={pagination.skip === 0 || loading}
                    >
                        Previous
                    </Button>

                    {/* Next */}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleNext}
                        disabled={
                            pagination.skip + pagination.limit >= pagination.total ||
                            loading
                        }
                    >
                        Next
                    </Button>

                </div>

            </div>

        </div>
    );
}
