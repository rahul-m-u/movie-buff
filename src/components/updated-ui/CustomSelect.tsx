"use client"

import { useEffect, useState } from "react"
import AxiosInstance from "@/lib/axios"

import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
    ComboboxTrigger,
    ComboboxValue,
} from "@/components/ui/combobox"

import { cn } from "@/lib/utils"

type Option = Record<string, any>

type SelectProps = {
    url?: string
    options?: Option[]

    itemText?: string
    itemValue?: string

    label?: string
    value?: string
    defaultValue?: string

    placeholder?: string
    searchPlaceholder?: string

    required?: boolean
    disabled?: boolean
    name?: string
    id?: string

    error?: string
    description?: string
    className?: string

    onChange?: (value: string) => void
}

export function CustomSelect({
    url,
    itemText = "name",
    itemValue = "id",
    label,
    value,
    defaultValue,
    placeholder = "Select an option",
    searchPlaceholder = "Search...",
    required = false,
    disabled = false,
    name,
    id,
    error,
    description,
    className,
    onChange,
}: SelectProps) {

    const [options, setOptions] = useState<Option[]>([])
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(false)
    const [internalValue, setInternalValue] = useState(defaultValue ?? "")

    console.log("internalValue : ", internalValue)

    const selectedValue = value ?? internalValue

    useEffect(() => {
        let active = true

        const loadOptions = async () => {
            setLoading(true)

            try {
                const response = await AxiosInstance.get(url, {
                    params: { search }
                })

                if (active) {
                    console.log("response.data.results : ", response.data.results)
                    setOptions(response.data.results ?? [])
                }
            } catch (error) {
                if (active) {
                    setOptions([])
                    console.error("Failed to load options:", error)
                }
            } finally {
                if (active) {
                    setLoading(false)
                }
            }
        }

        loadOptions()

        return () => {
            active = false
        }
    }, [url, search])

    const handleChange = (newValue: string | null) => {
        const updatedValue = newValue ?? ""

        if (value === undefined) {
            setInternalValue(updatedValue)
        }

        onChange?.(updatedValue)
    }

    return (
        <div className={cn("w-full space-y-2", className)}>

            {label && (
                <Label htmlFor={id}>
                    {label}
                    {required && (
                        <span className="ml-1 text-destructive">*</span>
                    )}
                </Label>
            )}

            <Combobox
                items={options}
                value={selectedValue}
                onValueChange={handleChange}
                disabled={disabled}
            >
                <ComboboxTrigger
                    id={id}
                    render={
                        <Button
                            variant="outline"
                            disabled={disabled}
                            className={cn(
                                "w-full justify-between font-normal",
                                error && "border-destructive"
                            )}
                        >
                            <ComboboxValue placeholder={placeholder}>
                                {selectedValue
                                    ? options.find(
                                        (item) => String(item[itemValue]) === String(selectedValue)
                                    )?.[itemText] ?? placeholder
                                    : placeholder}
                            </ComboboxValue>
                        </Button>
                    }
                />

                <ComboboxContent>
                    <ComboboxInput
                        placeholder={searchPlaceholder}
                        showTrigger={false}
                        value={search}
                        onChange={(event) =>
                            setSearch(event.currentTarget.value)
                        }
                    />

                    <ComboboxEmpty>
                        {loading ? "Loading..." : "No items found."}
                    </ComboboxEmpty>

                    <ComboboxList>
                        {(item: Option | undefined) => {
                            if (!item) return null

                            return (
                                <ComboboxItem
                                    key={String(item[itemValue])}
                                    value={String(item[itemValue])}
                                >
                                    {item[itemText]}
                                </ComboboxItem>
                            )
                        }}
                    </ComboboxList>
                </ComboboxContent>
            </Combobox>

            {description && !error && (
                <p className="text-sm text-muted-foreground">
                    {description}
                </p>
            )}

            {error && (
                <p className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </div>
    )
}
