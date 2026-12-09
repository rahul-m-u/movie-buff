"use client"

import { useState } from "react";
import AxiosInstance from "@/lib/axios";
import { errorFormatter } from "@/lib/utils";
import notify from "@/lib/notify";
import { File as FileIcon } from "lucide-react"
import { Profile } from "@/components/master-data/Profile/ProfileColumn";
import CustomAlert from "@/components/updated-ui/CustomAlert";
import CustomButton from "@/components/updated-ui/CustomButton";
import { CustomInput } from "@/components/updated-ui/CustomInput";
import { CustomTextarea } from "@/components/updated-ui/CustomTextarea";
import { CustomDatePicker } from "@/components/updated-ui/CustomDatePicker";
import { CustomFileUpload } from "@/components/updated-ui/CustomFileUpload";

type FormSuccessType = {
    mode: "add" | "edit",
    response: any
}

type FormProps = {
    mode: "add" | "edit",
    initialData?: Profile | undefined,
    formSubmit: (data: FormSuccessType) => void
}

export default function ProfileForm({ mode, initialData, formSubmit }: FormProps) {

    const isAddForm = mode === "add";

    const [formData, setFormData] = useState({
        name: initialData?.name ?? "",
        bio: initialData?.bio ?? "",
        dob: initialData?.dob ?? "",
        address: initialData?.address ?? "",
        profile_picture: null as File | null,
        profile_picture_url: initialData?.profile_picture_url ?? "",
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

            const FORMDATA = new FormData();

            FORMDATA.append("name", formData.name);
            FORMDATA.append("bio", formData.bio);
            FORMDATA.append("address", formData.address);

            // Convert Date to YYYY-MM-DD
            FORMDATA.append(
                "dob",
                formData.dob instanceof Date
                    ? formData.dob.toISOString().split("T")[0]
                    : formData.dob
            );

            if (formData.profile_picture instanceof File) {
                FORMDATA.append("profile_picture", formData.profile_picture);
            }


            const response = await AxiosInstance.post(
                "/master-data/profile",
                FORMDATA
            )

            if (response.status === 201) {
                formSubmit({
                    mode: 'add',
                    response: response.data
                })

                notify.success({
                    title: "Profile Added",
                    description: "Profile Added Successfully..!",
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

            const FORMDATA = new FormData();

            FORMDATA.append("name", formData.name);
            FORMDATA.append("bio", formData.bio);
            FORMDATA.append("address", formData.address);

            // Convert Date to YYYY-MM-DD
            FORMDATA.append(
                "dob",
                formData.dob instanceof Date
                    ? formData.dob.toISOString().split("T")[0]
                    : formData.dob
            );

            if (formData.profile_picture instanceof File) {
                FORMDATA.append("profile_picture", formData.profile_picture);
            }

            const response = await AxiosInstance.put(
                `/master-data/profile/${instance}`,
                FORMDATA
            )

            if (response.status === 200) {
                formSubmit({
                    mode: 'edit',
                    response: response.data
                })
                notify.success({
                    title: "Profile Updated",
                    description: "Profile Updated Successfully..!",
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
                        placeholder="Enter profile name"
                        value={formData.name}
                        onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                        }
                        required
                    />
                </div>

                <div className="space-y-2">
                    <CustomTextarea
                        label="Bio"
                        placeholder="Enter bio"
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        required
                    />
                </div>

                <div className="space-y-2">
                    <CustomTextarea
                        label="Address"
                        placeholder="Enter Address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                </div>

                <div className="space-y-2">
                    <CustomDatePicker
                        label="Date of Birth"
                        value={formData.dob}
                        onChange={(date: any) =>
                            setFormData({ ...formData, dob: date })
                        }
                        placeholder="Select date of birth"
                        required
                        maxDate={new Date()}
                    />
                </div>

                {!isAddForm && initialData && initialData.profile_picture_url && (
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
                                                window.open(`${process.env.NEXT_PUBLIC_BASE_URL}${initialData.profile_picture_url}`, "_blank")
                                            }
                                        }
                                    >
                                        {decodeURIComponent(initialData.profile_picture_url.split("/").pop() || "")}
                                    </CustomButton>
                                </div>
                            </div>
                        </div>
                    </div>
                )}



                <div className="space-y-2">
                    <CustomFileUpload
                        value={formData.profile_picture}
                        onChange={(file) =>
                            setFormData({
                                ...formData,
                                profile_picture: file as File | null,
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
