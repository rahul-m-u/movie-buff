"use client"

import { Button } from "@/components/ui/button";
import { Loader2, Pencil, Eye, Trash2, Plus } from "lucide-react";
import type { ComponentProps } from "react";

type ButtonMode = "edit" | "view" | "delete" | "add" | "custom";

type CustomButtonProps = Omit<
    ComponentProps<typeof Button>,
    "variant" | "size"
> & {
    mode?: ButtonMode;
    variant?: ComponentProps<typeof Button>["variant"];
    size?: ComponentProps<typeof Button>["size"];
    rounded?: boolean;
    loading?: boolean;
};

const buttonConfig = {
    edit: {
        icon: Pencil,
        variant: "ghost" as const,
        label: "",
    },
    view: {
        icon: Eye,
        variant: "ghost" as const,
        label: "",
    },
    delete: {
        icon: Trash2,
        variant: "destructive" as const,
        label: "",
    },
    add: {
        icon: Plus,
        variant: "default" as const,
        label: "Add",
    },
};

export default function CustomButton({
    mode = "custom",
    variant,
    size = "default",
    rounded = false,
    loading = false,
    disabled,
    children,
    className,
    ...props
}: CustomButtonProps) {

    const config = mode !== "custom"
        ? buttonConfig[mode]
        : null;

    const Icon = config?.icon;

    return (
        <Button
            variant={variant ?? config?.variant ?? "default"}
            size={size}
            disabled={disabled || loading}
            className={`${rounded ? "rounded-full" : ""} ${className ?? ""}`}
            {...props}
        >
            {loading ? (
                <Loader2 className="animate-spin" />
            ) : (
                Icon && <Icon />
            )}

            {children ?? config?.label}
        </Button>
    );
}
