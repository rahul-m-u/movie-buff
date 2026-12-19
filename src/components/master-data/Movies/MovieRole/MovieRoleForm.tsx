"use client"

import { useEffect, useState } from "react";
import { useParams } from 'next/navigation';
import AxiosInstance from "@/lib/axios";
import { errorFormatter } from "@/lib/utils";
import notify from "@/lib/notify";
import { MovieRole } from "./MovieRoleColumn";
import CustomAlert from "@/components/updated-ui/CustomAlert";
import CustomButton from "@/components/updated-ui/CustomButton";
import { CustomSelect } from "@/components/updated-ui/CustomSelect";

type FormSuccessType = {
    mode: "add" | "edit",
    response: any
}

type FormProps = {
    mode: "add" | "edit",
    initialData?: MovieRole | undefined,
    formSubmit: (data: FormSuccessType) => void
}

export default function MovieRoleForm({ mode, initialData, formSubmit }: FormProps) {

    const params = useParams<{ movie_id: string }>();

    const [movieInstance, setMovieInstance] = useState(params.movie_id ?? "")

    const isAddForm = mode === "add";

    const [formData, setFormData] = useState({
        role_id: initialData?.role_id ?? "",
        profile_id: initialData?.profile_id ?? "",
    })
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const instance = initialData?.id ?? ""

    useEffect(() => {
        if (initialData) {
            setFormData({
                role_id: initialData.role_id ?? "",
                profile_id: initialData?.profile_id ?? "",
            })
        }
    }, [initialData])

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (isAddForm) {
            addFormSubmit();
        } else {
            editFormSubmit();
        }
    };

    const addFormSubmit = async () => {
        try {
            setLoading(true);

            const response = await AxiosInstance.post(
                `/master-data/movie/${movieInstance}/movie-role/`,
                formData
            )

            if (response.status === 201) {
                formSubmit({
                    mode: 'add',
                    response: response.data
                })

                notify.success({
                    title: "Movie Role Added",
                    description: "Movie Role Added Successfully..!",
                })

            } else if (response.status === 422) {
                const errorMessage = errorFormatter(response.data)
                setError(errorMessage)
                notify.warning({
                    title: "Form Error",
                    description: "Please check the fields!!",
                })
            } else {
                setError("Something went wrong, Please try again later..!")
                notify.error({
                    title: "Server Error",
                    description: "Something went wrong, Please try again later..!",
                })
            }

        } catch (error) {
            setError("Something went wrong, Please try again later..!")
            notify.error({
                title: "Form Error",
                description: "Please check the fields!!",
            })
        } finally {
            setLoading(false);
        }
    }

    const editFormSubmit = async () => {
        try {
            setLoading(true);

            const response = await AxiosInstance.put(
                `/master-data/movie/${movieInstance}/movie-role/${instance}`,
                formData
            )

            if (response.status === 200) {
                formSubmit({
                    mode: 'edit',
                    response: response.data
                })
                notify.success({
                    title: "Movie Role Updated",
                    description: "Movie Role Updated Successfully..!",
                })

            } else if (response.status === 422) {
                const errorMessage = errorFormatter(response.data)
                setError(errorMessage)
                notify.warning({
                    title: "Form Error",
                    description: "Please check the fields!!",
                })
            } else {
                setError("Something went wrong, Please try again later..!")
                notify.error({
                    title: "Server Error",
                    description: "Something went wrong, Please try again later..!",
                })
            }

        } catch (error) {
            setError("Something went wrong, Please try again later..!")
            notify.error({
                title: "Server Error",
                description: "Something went wrong, Please try again later..!",
            })
        } finally {
            setLoading(false);
        }
    }

    return (
        <main>
            <form onSubmit={handleSubmit} className="space-y-5">

                {/* Error */}
                {error && (
                    <CustomAlert title="Error" description={error} type="error" />
                )}

                <div className="space-y-2">
                    <CustomSelect
                        label="Role"
                        url="/master-data/profile"
                        placeholder="Select Profile"
                        defaultValue={initialData?.profile_id ?? ""}
                        value={formData.profile_id}
                        onChange={(value) =>
                            setFormData({ ...formData, profile_id: value })
                        }
                        required
                    />
                </div>

                <div className="space-y-2">
                    <CustomSelect
                        label="Role"
                        url="/master-data/roles"
                        placeholder="Select Role"
                        defaultValue={initialData?.role_id ?? ""}
                        value={formData.role_id}
                        onChange={(value) =>
                            setFormData({ ...formData, role_id: value })
                        }
                        required
                    />
                </div>

                {/* Submit */}
                <CustomButton
                    type="submit"
                    mode="custom"
                    loading={loading}
                    className="w-full h-12"
                >
                    {isAddForm ? "Save" : "Update"}
                </CustomButton>
            </form>
        </main>
    )
}
