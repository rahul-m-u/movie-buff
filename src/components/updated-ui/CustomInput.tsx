
"use client"

import * as React from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type InputProps = Omit<
    React.ComponentProps<typeof Input>,
    "value" | "defaultValue" | "onChange"
> & {
    label?: string
    value?: string | number
    defaultValue?: string | number
    onChange?: React.ChangeEventHandler<HTMLInputElement>
    error?: string
    containerClassName?: string
}

export function CustomInput({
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
}: InputProps) {
    const inputId = React.useId()
    const fieldId = id || inputId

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

            <Input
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
