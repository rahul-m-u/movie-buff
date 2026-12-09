
"use client"

import * as React from "react"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type CustomTextareaProps = Omit<
    React.ComponentProps<typeof Textarea>,
    "value" | "defaultValue" | "onChange"
> & {
    label?: string
    value?: string
    defaultValue?: string
    onChange?: React.ChangeEventHandler<HTMLTextAreaElement>
    error?: string
    containerClassName?: string
}

export function CustomTextarea({
    label,
    value,
    defaultValue,
    onChange,
    error,
    className,
    containerClassName,
    id,
    required,
    ...props
}: CustomTextareaProps) {
    const textareaId = React.useId()
    const fieldId = id || textareaId

    return (
        <div className={cn("w-full space-y-2", containerClassName)}>
            {label && (
                <Label htmlFor={fieldId}>
                    {label}
                    {required && (
                        <span className="text-destructive ml-1">*</span>
                    )}
                </Label>
            )}

            <Textarea
                {...props}
                id={fieldId}
                required={required}
                value={value}
                defaultValue={defaultValue}
                onChange={onChange}
                aria-invalid={!!error}
                className={cn(
                    error && "border-destructive focus-visible:ring-destructive",
                    className
                )}
            />

            {error && (
                <p className="text-sm text-destructive">{error}</p>
            )}
        </div>
    )
}
