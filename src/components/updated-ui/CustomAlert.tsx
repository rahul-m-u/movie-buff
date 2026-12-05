"use client"

import {
    CheckCircle2Icon,
    InfoIcon,
    AlertTriangleIcon
} from "lucide-react"

import {
    Alert,
    AlertDescription,
    AlertTitle,
} from "@/components/ui/alert"

type AlertProp = {
    type: "default" | "info" | "error";
    title?: string;
    description: string;
}


export default function CustomAlert(prop: AlertProp) {
    const { type, title, description } = prop;
    return (
        <Alert className="max-w-md">
            {type === "default" ? (
                <CheckCircle2Icon />
            ) : type === "info" ? (
                <InfoIcon />
            ) : (
                <AlertTriangleIcon />
            )}

            <AlertTitle>{title}</AlertTitle>
            <AlertDescription>
                {description}
            </AlertDescription>
        </Alert>
    )
}
