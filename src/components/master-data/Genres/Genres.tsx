
"use client";

import { useState } from "react";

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
import { columns, Genre } from "./columns";
import GenresForm from "./GenresForm";
import CustomButton from "@/components/updated-ui/CustomButton";
import AxiosInstance from "@/lib/axios";
import notify from "@/lib/notify";

type FormMode = "add" | "edit";

export default function Genres() {

    const [refreshKey, setRefreshKey] = useState(0);

    const [formOpen, setFormOpen] = useState(false);
    const [formMode, setFormMode] = useState<FormMode>("add");
    const [selectedGenre, setSelectedGenre] = useState<Genre | undefined>();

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
        setSelectedGenre(undefined);
        setFormOpen(true);
    };

    // Open Edit Dialog
    const handleEdit = (genre: Genre) => {
        setFormMode("edit");
        setSelectedGenre(genre);
        setFormOpen(true);
    };

    // Open View Dialog
    const handleView = (genre: Genre) => {
        setSelectedGenre(genre);
        setViewOpen(true);
    };

    // Open Delete Confirmation
    const handleDelete = (genre: Genre) => {
        setSelectedGenre(genre);
        setDeleteOpen(true);
    };

    // Form success callback
    const handleFormSuccess = () => {
        setFormOpen(false);
        setSelectedGenre(undefined);
        refreshTable();
    };

    // Delete Genre
    const confirmDelete = async () => {
        if (!selectedGenre) return;

        setLoading(true);

        try {
            // Change id to the actual primary key field in your Genre type
            await AxiosInstance.delete(
                `/master-data/genres/${selectedGenre.id}`
            );

            notify.success("Genre deleted successfully");

            setDeleteOpen(false);
            setSelectedGenre(undefined);

            refreshTable();

        } catch (error) {
            console.error("Error deleting genre:", error);
            notify.error("Unable to delete genre");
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
                            <span>Genres</span>

                            <CustomButton
                                mode="add"
                                onClick={handleAdd}
                            >
                                Add Genre
                            </CustomButton>
                        </div>
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <DataTable
                        columns={columns}
                        url="/master-data/genres"
                        pageSize={10}
                        refreshKey={refreshKey}
                        actions={(genre: Genre) => (
                            <div className="flex justify-end gap-2">

                                <CustomButton
                                    mode="edit"
                                    size="icon"
                                    onClick={() => handleEdit(genre)}
                                />

                                <CustomButton
                                    mode="delete"
                                    size="sm"
                                    onClick={() => handleDelete(genre)}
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
                            {formMode === "add" ? "Add Genre" : "Edit Genre"}
                        </DialogTitle>
                    </DialogHeader>

                    <GenresForm
                        mode={formMode}
                        initialData={selectedGenre}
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
                        <DialogTitle>Genre Details</DialogTitle>
                    </DialogHeader>

                    {selectedGenre && (
                        <div className="space-y-3">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Genre Name
                                </p>
                                <p className="font-medium">
                                    {selectedGenre.name}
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
                            Delete Genre?
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                            Are you sure you want to delete
                            {" "}
                            <strong>{selectedGenre?.name}</strong>?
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
