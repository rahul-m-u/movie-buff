"use client"

import { useEffect, useState } from "react";
import { useParams } from 'next/navigation';
import AxiosInstance from "@/lib/axios";
import { errorFormatter } from "@/lib/utils";
import notify from "@/lib/notify";
import { MovieGenre } from "./MovieGenreColumn";
import CustomAlert from "@/components/updated-ui/CustomAlert";
import CustomButton from "@/components/updated-ui/CustomButton";
import { CustomSelect } from "@/components/updated-ui/CustomSelect";

type FormSuccessType = {
    mode: "add" | "edit",
    response: any
}

type FormProps = {
    mode: "add" | "edit",
    initialData?: MovieGenre | undefined,
    formSubmit: (data: FormSuccessType) => void
}

export default function MovieGenreForm({ mode, initialData, formSubmit }: FormProps) {

    const params = useParams<{ movie_id: string }>();

    const [movieInstance, setMovieInstance] = useState(params.movie_id ?? "")

    const isAddForm = mode === "add";

    const [formData, setFormData] = useState({
        genre_id: initialData?.genre_id ?? "",
    })
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const instance = initialData?.id ?? ""

    useEffect(() => {
        if (initialData) {
            setFormData({
                genre_id: initialData?.genre_id ?? "",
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
                `/master-data/movie/${movieInstance}/movie-genre/`,
                formData
            )

            if (response.status === 201) {
                formSubmit({
                    mode: 'add',
                    response: response.data
                })

                notify.success({
                    title: "Movie Genre Added",
                    description: "Movie Genre Added Successfully..!",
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
                `/master-data/movie/${movieInstance}/movie-genre/${instance}`,
                formData
            )

            if (response.status === 200) {
                formSubmit({
                    mode: 'edit',
                    response: response.data
                })
                notify.success({
                    title: "Movie Genre Updated",
                    description: "Movie Genre Updated Successfully..!",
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
                        label="Genre"
                        url="/master-data/genres"
                        placeholder="Select Genre"
                        defaultValue={initialData?.genre_id ?? ""}
                        value={formData.genre_id}
                        onChange={(value) =>
                            setFormData({ ...formData, genre_id: value })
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
