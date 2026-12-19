"use client"

import { useState } from "react";
import AxiosInstance from "@/lib/axios";
import { errorFormatter } from "@/lib/utils";
import notify from "@/lib/notify";
import CustomAlert from "@/components/updated-ui/CustomAlert";
import CustomButton from "@/components/updated-ui/CustomButton";

type FormSuccessType = {
    mode: "add" | "edit",
    response: any
}

type Language = {
    id: string;
    name: string;
}

type FormProps = {
    mode: "add" | "edit",
    initialData?: Language | undefined,
    formSubmit: (data: FormSuccessType) => void
}

export default function LanguageForm({ mode, initialData, formSubmit }: FormProps) {

    const isAddForm = mode === "add";

    const [formData, setFormData] = useState({
        name: initialData?.name ?? "",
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

    const addFormSubmit = async () => {
        try {
            setLoading(true);

            const response = await AxiosInstance.post(
                "/master-data/languages",
                formData
            )

            if (response.status === 201) {
                formSubmit({
                    mode: 'add',
                    response: response.data
                })

                notify.success({
                    title: "Language Added",
                    description: "Language Added Successfully..!",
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
                `/master-data/languages/${instance}`,
                formData
            )

            if (response.status === 200) {
                formSubmit({
                    mode: 'edit',
                    response: response.data
                })
                notify.success({
                    title: "Language Updated",
                    description: "Language Updated Successfully..!",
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
                    <label className="text-sm font-medium">Name</label>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Enter the language"
                            required
                            disabled={loading}
                            value={formData.name}
                            onChange={(e) =>
                                setFormData({ ...formData, name: e.target.value })
                            }
                            className="h-12 w-full rounded-lg border border-white/10 bg-[#202020] pl-11 pr-4 text-sm outline-none transition focus:border-red-600 focus:ring-1 focus:ring-red-600"
                        />
                    </div>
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
