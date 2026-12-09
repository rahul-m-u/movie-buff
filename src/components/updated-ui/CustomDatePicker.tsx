
"use client"

import * as React from "react"
import { format, isValid, parseISO, startOfDay } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

type DateValue = Date | string | undefined

type CustomDatePickerProps = {
    label?: string
    value?: DateValue
    onChange: (date: Date | undefined) => void

    placeholder?: string
    error?: string
    required?: boolean
    disabled?: boolean

    allowPastDates?: boolean
    allowFutureDates?: boolean

    minDate?: DateValue
    maxDate?: DateValue

    minYear?: number
    maxYear?: number

    dateFormat?: string
    className?: string
}

const parseDate = (value?: DateValue): Date | undefined => {
    if (!value) return undefined

    const date = value instanceof Date ? value : parseISO(value)

    return isValid(date) ? date : undefined
}

export function CustomDatePicker({
    label,
    value,
    onChange,
    placeholder = "Pick a date",
    error,
    required = false,
    disabled = false,

    allowPastDates = true,
    allowFutureDates = true,

    minDate,
    maxDate,

    minYear = 1900,
    maxYear = new Date().getFullYear() + 20,

    dateFormat = "PPP",
    className,
}: CustomDatePickerProps) {

    const selectedDate = React.useMemo(
        () => parseDate(value),
        [value]
    )

    const minimumDate = parseDate(minDate)
    const maximumDate = parseDate(maxDate)

    const today = startOfDay(new Date())

    // Calculate calendar navigation boundaries
    const startMonth = minimumDate
        ? minimumDate
        : !allowPastDates
            ? today
            : new Date(minYear, 0, 1)

    const endMonth = maximumDate
        ? maximumDate
        : !allowFutureDates
            ? today
            : new Date(maxYear, 11, 31)

    // Disable dates dynamically
    const isDateDisabled = (date: Date) => {
        const currentDate = startOfDay(date)

        if (!allowPastDates && currentDate < today) {
            return true
        }

        if (!allowFutureDates && currentDate > today) {
            return true
        }

        if (
            minimumDate &&
            currentDate < startOfDay(minimumDate)
        ) {
            return true
        }

        if (
            maximumDate &&
            currentDate > startOfDay(maximumDate)
        ) {
            return true
        }

        return false
    }

    return (
        <div className="w-full space-y-2">

            {label && (
                <label className="text-sm font-medium">
                    {label}
                    {required && (
                        <span className="ml-1 text-destructive">*</span>
                    )}
                </label>
            )}

            <Popover>
                <PopoverTrigger
                    render={
                        <Button
                            type="button"
                            variant="outline"
                            disabled={disabled}
                            className={cn(
                                "w-full justify-start text-left font-normal",
                                !selectedDate && "text-muted-foreground",
                                error && "border-destructive",
                                className
                            )}
                        />
                    }
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />

                    {selectedDate ? (
                        format(selectedDate, dateFormat)
                    ) : (
                        <span>{placeholder}</span>
                    )}
                </PopoverTrigger>

                <PopoverContent
                    className="w-auto p-0"
                    align="start"
                >
                    <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={onChange}
                        disabled={isDateDisabled}
                        captionLayout="dropdown"
                        startMonth={startMonth}
                        endMonth={endMonth}
                        defaultMonth={selectedDate ?? endMonth}
                    />
                </PopoverContent>
            </Popover>

            {error && (
                <p className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </div>
    )
}
