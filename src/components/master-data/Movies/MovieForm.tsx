"use client"

import { useState } from "react";
import AxiosInstance from "@/lib/axios";
import { errorFormatter } from "@/lib/utils";
import notify from "@/lib/notify";
import { File as FileIcon } from "lucide-react"
import { Movie } from "@/components/master-data/Movies/MovieColumn";
import CustomAlert from "@/components/updated-ui/CustomAlert";
import CustomButton from "@/components/updated-ui/CustomButton";
import { CustomInput } from "@/components/updated-ui/CustomInput";
import { CustomTextarea } from "@/components/updated-ui/CustomTextarea";
import { CustomDatePicker } from "@/components/updated-ui/CustomDatePicker";
import { CustomFileUpload } from "@/components/updated-ui/CustomFileUpload";
import { CustomSelect } from "@/components/updated-ui/CustomSelect";

type FormSuccessType = {
    mode: "add" | "edit",
    response: any
}

type FormProps = {
    mode: "add" | "edit",
    initialData?: Movie | undefined,
    formSubmit: (data: FormSuccessType) => void
}

export default function MovieForm({ mode, initialData, formSubmit }: FormProps) {

    const isAddForm = mode === "add";

    const [formData, setFormData] = useState({
        name: initialData?.name ?? "",
        synopsis: initialData?.synopsis ?? "",
        release_date: initialData?.release_date ?? "",
        poster: null as File | null,
        poster_url: initialData?.poster_url ?? "",
        language_id: initialData?.language_id ?? ""
    })
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const instance = initialData?.id ?? ""

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        // TODO: Connect your FastAPI authentication API here.
        console.log("Auth data:", formData);

        if (isAddForm) {
            addFormSubmit();
        } else {
            editFormSubmit();
        }
    };

    const generateFormData = async () => {
        const FORMDATA = new FormData();

        FORMDATA.append("name", formData.name);
        FORMDATA.append("synopsis", formData.synopsis);
        FORMDATA.append("language_id", formData.language_id);

        // Convert Date to YYYY-MM-DD
        FORMDATA.append(
            "release_date",
            formData.release_date instanceof Date
                ? formData.release_date.toISOString().split("T")[0]
                : formData.release_date
        );

        if (formData.poster instanceof File) {
            FORMDATA.append("poster", formData.poster);
        }

        return FORMDATA
    }

    const addFormSubmit = async () => {
        try {
            setLoading(true);

            const FORMDATA = await generateFormData();

            const response = await AxiosInstance.post(
                "/master-data/movie",
                FORMDATA
            )

            if (response.status === 201) {
                formSubmit({
                    mode: 'add',
                    response: response.data
                })

                notify.success({
                    title: "Movie Added",
                    description: "Movie Added Successfully..!",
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

            const FORMDATA = await generateFormData();

            const response = await AxiosInstance.put(
                `/master-data/movie/${instance}`,
                FORMDATA
            )

            if (response.status === 200) {
                formSubmit({
                    mode: 'edit',
                    response: response.data
                })
                notify.success({
                    title: "Movie Updated",
                    description: "Movie Updated Successfully..!",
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
                    <CustomInput
                        label="Name"
                        placeholder="Enter movie name"
                        value={formData.name}
                        onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                        }
                        required
                    />
                </div>

                <div className="space-y-2">
                    <CustomSelect
                        label="Language"
                        url="/master-data/languages"
                        placeholder="Select Language"
                        defaultValue={initialData?.language_id ?? ""}
                        value={formData.language_id}
                        onChange={(value) =>
                            setFormData({ ...formData, language_id: value })
                        }
                        required
                    />
                </div>

                <div className="space-y-2">
                    <CustomDatePicker
                        label="Date of Release"
                        value={formData.release_date}
                        onChange={(date: any) =>
                            setFormData({ ...formData, release_date: date })
                        }
                        placeholder="Select date of release"
                        required
                        maxDate={new Date()}
                    />
                </div>

                <div className="space-y-2">
                    <CustomTextarea
                        label="Synopsis"
                        placeholder="Enter Synopsis"
                        value={formData.synopsis}
                        onChange={(e) => setFormData({ ...formData, synopsis: e.target.value })}
                    />
                </div>

                {!isAddForm && initialData && initialData.poster_url && (
                    <div className="space-y-2">
                        <div
                            className="flex items-center justify-between rounded-md border p-3"
                        >
                            <div className="flex min-w-0 items-center gap-2">
                                <FileIcon className="h-5 w-5 shrink-0 text-muted-foreground" />

                                <div className="min-w-0">
                                    <CustomButton variant="ghost"
                                        className="truncate text-sm font-medium"
                                        onClick={
                                            () => {
                                                window.open(`${process.env.NEXT_PUBLIC_BASE_URL}${initialData.poster_url}`, "_blank")
                                            }
                                        }
                                    >
                                        {decodeURIComponent(initialData.poster_url.split("/").pop() || "")}
                                    </CustomButton>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div className="space-y-2">
                    <CustomFileUpload
                        value={formData.poster}
                        onChange={(file) =>
                            setFormData({
                                ...formData,
                                poster: file as File | null,
                            })
                        }
                        accept="image/*"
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
