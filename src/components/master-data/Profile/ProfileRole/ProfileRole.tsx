
"use client";

import { useState } from "react";
import { useParams } from 'next/navigation';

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
import { columns, ProfileRole } from "./ProfileRoleColumn";
import ProfileRoleForm from "./ProfileRoleForm";
import CustomButton from "@/components/updated-ui/CustomButton";
import AxiosInstance from "@/lib/axios";
import notify from "@/lib/notify";

type FormMode = "add" | "edit";

export default function ProfileRoles() {

    const params = useParams<{ profile_id: string }>();

    const [profileInstance, setProfileInstance] = useState(params.profile_id ?? "")

    const [refreshKey, setRefreshKey] = useState(0);

    const [formOpen, setFormOpen] = useState(false);
    const [formMode, setFormMode] = useState<FormMode>("add");
    const [selectedItem, setSelectedItem] = useState<ProfileRole | undefined>();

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
    const handleEdit = (item: ProfileRole) => {
        setFormMode("edit");
        setSelectedItem(item);
        setFormOpen(true);
    };

    // Open Delete Confirmation
    const handleDelete = (item: ProfileRole) => {
        setSelectedItem(item);
        setDeleteOpen(true);
    };

    // Form success callback
    const handleFormSuccess = () => {
        setFormOpen(false);
        setSelectedItem(undefined);
        refreshTable();
    };

    // Delete Profile
    const confirmDelete = async () => {
        if (!selectedItem) return;

        setLoading(true);

        try {
            // Change id to the actual primary key field in your Profile type
            await AxiosInstance.delete(
                `/master-data/profile/${profileInstance}/profile-role/${selectedItem.id}`
            );

            notify.success("Profile deleted successfully");

            setDeleteOpen(false);
            setSelectedItem(undefined);

            refreshTable();

        } catch (error) {
            console.error("Error deleting Profile:", error);
            notify.error("Unable to delete Profile");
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
                            <span>Profiles</span>

                            <CustomButton
                                mode="add"
                                onClick={handleAdd}
                            >
                                Add Profile Role
                            </CustomButton>
                        </div>
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <DataTable
                        columns={columns}
                        url={`/master-data/profile/${profileInstance}/profile-role`}
                        pageSize={10}
                        refreshKey={refreshKey}
                        actions={(item: ProfileRole) => (
                            <div className="flex justify-end gap-2">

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
                            {formMode === "add" ? "Add Profile" : "Edit Profile"}
                        </DialogTitle>
                    </DialogHeader>

                    <ProfileRoleForm
                        mode={formMode}
                        initialData={selectedItem}
                        formSubmit={handleFormSuccess}
                    />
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
                            Delete Profile?
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                            Are you sure you want to delete
                            {" "}
                            {selectedItem && selectedItem.role && <strong>{selectedItem.role.name}</strong>}?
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
