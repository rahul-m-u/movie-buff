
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
} from "@/components/ui/combobox"

type Option = Record<string, any>

type MultiSelectProps = {
    url: string
    itemText: string
    itemValue: string
    value?: string[]
    label?: string
    defaultValue?: string[]
    placeholder?: string
    onChange?: (values: string[]) => void
}

export function CustomMultiSelect({
    url,
    itemText,
    itemValue,
    value,
    label,
    defaultValue = [],
    placeholder = "Select options",
    onChange,
}: MultiSelectProps) {

    const [options, setOptions] = useState<Option[]>([])
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(false)
    const [internalValue, setInternalValue] = useState(defaultValue)

    const selectedValues = value ?? internalValue

    useEffect(() => {
        let active = true

        const loadOptions = async () => {
            setLoading(true)

            try {
                const response = await AxiosInstance.get(url, {
                    params: { search }
                })

                if (active) {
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

    const handleChange = (newValues: string[]) => {
        if (value === undefined) {
            setInternalValue(newValues)
        }

        onChange?.(newValues)
    }

    const toggleValue = (selectedValue: string) => {
        const updatedValues = selectedValues.includes(selectedValue)
            ? selectedValues.filter(item => item !== selectedValue)
            : [...selectedValues, selectedValue]

        handleChange(updatedValues)
    }

    const selectedOptions = selectedValues.map(selectedValue =>
        options.find(
            item => String(item[itemValue]) === selectedValue
        )
    ).filter((item): item is Option => item !== undefined)

    return (
        <div className="space-y-2">
            {label && (
                <Label>{label}</Label>
            )}
            <Combobox
                items={options}
                multiple
                value={selectedValues}
                onValueChange={handleChange}
            >
                <ComboboxTrigger
                    render={
                        <Button
                            variant="outline"
                            className="w-full justify-between font-normal"
                        >
                            {selectedValues.length
                                ? `${selectedValues.length} selected`
                                : placeholder}
                        </Button>
                    }
                />

                <ComboboxContent>
                    <ComboboxInput
                        placeholder="Search..."
                        showTrigger={false}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />

                    <ComboboxEmpty>
                        {loading ? "Loading..." : "No items found."}
                    </ComboboxEmpty>

                    <ComboboxList>
                        {(item: Option) => (
                            <ComboboxItem
                                key={String(item[itemValue])}
                                value={String(item[itemValue])}
                            >
                                {item[itemText]}
                            </ComboboxItem>
                        )}
                    </ComboboxList>
                </ComboboxContent>
            </Combobox>

            <div className="flex flex-wrap gap-2">
                {selectedOptions.map((item: Option) => (
                    <div
                        key={String(item[itemValue])}
                        className="flex items-center gap-2 rounded-md bg-secondary px-2 py-1 text-sm"
                    >
                        {item[itemText]}

                        <button
                            type="button"
                            onClick={() => toggleValue(String(item[itemValue]))}
                            className="text-muted-foreground hover:text-destructive"
                        >
                            ×
                        </button>
                    </div>
                ))}

                {selectedValues.length > 0 && (
                    <button
                        type="button"
                        onClick={() => handleChange([])}
                        className="text-sm text-muted-foreground hover:text-destructive"
                    >
                        Clear all
                    </button>
                )}
            </div>
        </div>
    )
}
