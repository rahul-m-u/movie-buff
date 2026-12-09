
"use client"

import * as React from "react"
import { Upload, X, File as FileIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type FileUploadProps = {
    value?: File | File[] | null
    onChange?: (files: File | File[] | null) => void
    accept?: string
    multiple?: boolean
    maxSize?: number // MB
    disabled?: boolean
    className?: string
    placeholder?: string
}

const DEFAULT_ACCEPT = ".pdf,.jpg,.jpeg,.png"

export function CustomFileUpload({
    value,
    onChange,
    accept = DEFAULT_ACCEPT,
    multiple = false,
    maxSize = 5,
    disabled = false,
    className,
    placeholder = "Choose a file or drag it here",
}: FileUploadProps) {
    const inputRef = React.useRef<HTMLInputElement>(null)

    const files = React.useMemo(() => {
        if (!value) return []
        return Array.isArray(value) ? value : [value]
    }, [value])

    const handleFiles = (selectedFiles: FileList | null) => {
        console.log("Selected Files : ", selectedFiles)
        if (!selectedFiles) return

        const selected = Array.from(selectedFiles)

        console.log("Type : ", typeof selected[0])

        const validFiles = selected.filter(
            (file) => file.size <= maxSize * 1024 * 1024
        )

        if (validFiles.length === 0) return

        const result = multiple
            ? [...files, ...validFiles]
            : validFiles[0]

        console.log("result : ", result)

        onChange?.(result)

        if (inputRef.current) {
            inputRef.current.value = ""
        }
    }

    const removeFile = (index: number) => {
        const updated = files.filter((_, i) => i !== index)

        onChange?.(
            updated.length === 0
                ? null
                : multiple
                    ? updated
                    : updated[0]
        )
    }

    return (
        <div className={cn("space-y-3", className)}>
            <div
                onClick={() => !disabled && inputRef.current?.click()}
                className={cn(
                    "flex cursor-pointer flex-col items-center justify-center",
                    "rounded-lg border-2 border-dashed p-6 text-center",
                    "transition-colors hover:border-primary hover:bg-muted/50",
                    disabled && "cursor-not-allowed opacity-50"
                )}
            >
                <Upload className="mb-2 h-8 w-8 text-muted-foreground" />

                <p className="text-sm font-medium">{placeholder}</p>

                <p className="mt-1 text-xs text-muted-foreground">
                    {accept.split(",").join(", ")} · Max {maxSize} MB
                </p>

                <input
                    ref={inputRef}
                    type="file"
                    accept={accept}
                    multiple={multiple}
                    disabled={disabled}
                    className="hidden"
                    onChange={(e) => handleFiles(e.target.files)}
                />
            </div>

            {files.length > 0 && (
                <div className="space-y-2">
                    {files.map((file, index) => (
                        <div
                            key={`${file.name}-${index}`}
                            className="flex items-center justify-between rounded-md border p-3"
                        >
                            <div className="flex min-w-0 items-center gap-2">
                                <FileIcon className="h-5 w-5 shrink-0 text-muted-foreground" />

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium">
                                        {file.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {(file.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                </div>
                            </div>

                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                disabled={disabled}
                                onClick={() => removeFile(index)}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
