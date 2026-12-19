
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { DataTable } from "@/components/updated-ui/tables/data-table";
import { columns, Movie } from "./MovieColumn";
import MovieForm from "./MovieForm";
import CustomButton from "@/components/updated-ui/CustomButton";
import AxiosInstance from "@/lib/axios";
import notify from "@/lib/notify";

type FormMode = "add" | "edit";

export default function Movies() {

    const [refreshKey, setRefreshKey] = useState(0);

    const [formOpen, setFormOpen] = useState(false);
    const [formMode, setFormMode] = useState<FormMode>("add");
    const [selectedItem, setSelectedItem] = useState<Movie | undefined>();

    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);

    const [loading, setLoading] = useState(false);

    // Refresh table
    const refreshTable = () => {
        setRefreshKey((prev) => prev + 1);
    };

    // Open Add Dialog
    const handleAdd = () => {
        setFormMode("add");
        setSelectedItem(undefined);
        setFormOpen(true);
    };

    // Open Edit Dialog
    const handleEdit = (item: Movie) => {
        setFormMode("edit");
        setSelectedItem(item);
        setFormOpen(true);
    };

    // Open View Dialog
    const handleView = (item: Movie) => {
        setSelectedItem(item);
        setViewOpen(true);
    };

    // Open Delete Confirmation
    const handleDelete = (item: Movie) => {
        setSelectedItem(item);
        setDeleteOpen(true);
    };

    // Form success callback
    const handleFormSuccess = () => {
        setFormOpen(false);
        setSelectedItem(undefined);
        refreshTable();
    };

    const router = useRouter()

    const handleRoute = (item: Movie) => {
        router.push(`/admin/master-data/movie/${item.id}/detail`)
        router.refresh();
    }

    // Delete Movie
    const confirmDelete = async () => {
        if (!selectedItem) return;

        setLoading(true);

        try {
            // Change id to the actual primary key field in your Movie type
            await AxiosInstance.delete(
                `/master-data/movie/${selectedItem.id}`
            );

            notify.success("Movie deleted successfully");

            setDeleteOpen(false);
            setSelectedItem(undefined);

            refreshTable();

        } catch (error) {
            console.error("Error deleting Movie:", error);
            notify.error("Unable to delete Movie");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>
                        <div className="flex items-center justify-between">
                            <span>Movies</span>

                            <CustomButton
                                mode="add"
                                onClick={handleAdd}
                            >
                                Add Movie
                            </CustomButton>
                        </div>
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <DataTable
                        columns={columns}
                        url="/master-data/movie"
                        pageSize={10}
                        refreshKey={refreshKey}
                        actions={(item: Movie) => (
                            <div className="flex justify-end gap-2">

                                <CustomButton
                                    variant="outline"
                                    onClick={() => handleRoute(item)}
                                >
                                    Detail
                                </CustomButton>

                                <CustomButton
                                    mode="edit"
                                    size="icon"
                                    onClick={() => handleEdit(item)}
                                />

                                <CustomButton
                                    mode="delete"
                                    size="sm"
                                    onClick={() => handleDelete(item)}
                                />

                            </div>
                        )}
                    />
                </CardContent>
            </Card>

            {/* Add / Edit Dialog */}
            <Dialog
                open={formOpen}
                onOpenChange={setFormOpen}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {formMode === "add" ? "Add Movie" : "Edit Movie"}
                        </DialogTitle>
                    </DialogHeader>

                    <MovieForm
                        mode={formMode}
                        initialData={selectedItem}
                        formSubmit={handleFormSuccess}
                    />
                </DialogContent>
            </Dialog>

            {/* View Dialog */}
            <Dialog
                open={viewOpen}
                onOpenChange={setViewOpen}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Movie Details</DialogTitle>
                    </DialogHeader>

                    {selectedItem && (
                        <div className="space-y-3">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Movie Name
                                </p>
                                <p className="font-medium">
                                    {selectedItem.name}
                                </p>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog
                open={deleteOpen}
                onOpenChange={setDeleteOpen}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Delete Movie?
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                            Are you sure you want to delete
                            {" "}
                            <strong>{selectedItem?.name}</strong>?
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={loading}>
                            Cancel
                        </AlertDialogCancel>

                        <AlertDialogAction
                            onClick={(event) => {
                                event.preventDefault();
                                confirmDelete();
                            }}
                            disabled={loading}
                        >
                            {loading ? "Deleting..." : "Delete"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
