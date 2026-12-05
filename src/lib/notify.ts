"use client"

import { toast } from "@/components/ui/toast";

type ToastType = "default" | "success" | "info" | "warning" | "error";

type ToastOptions = {
    title?: string;
    description?: string;
};

function showToast(
    type: ToastType,
    options: ToastOptions | string
) {
    const toastOptions =
        typeof options === "string"
            ? { description: options }
            : options;

    const { title, description } = toastOptions;

    return toast.add({
        type,
        ...(title && { title }),
        ...(description && { description }),
    });
}

const notify = {
    show: (options: ToastOptions | string) =>
        showToast("default", options),

    success: (options: ToastOptions | string) =>
        showToast("success", options),

    error: (options: ToastOptions | string) =>
        showToast("error", options),

    info: (options: ToastOptions | string) =>
        showToast("info", options),

    warning: (options: ToastOptions | string) =>
        showToast("warning", options),
};

export default notify;
