"use client"

import * as React from "react"

import {Button} from "@/components/ui/button"
import {Calendar} from "@/components/ui/calendar"
import {Popover, PopoverContent, PopoverTrigger,} from "@/components/ui/popover"
import {ChevronDownIcon} from "lucide-react"

type DatePickerProps = {
    value?: Date;
    onChange?: (date: Date) => void;
}

export function DatePicker({value, onChange}: DatePickerProps) {
    const [open, setOpen] = React.useState(false)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return (
        <div className="flex flex-col gap-3">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        id="date"
                        className="w-fit justify-between font-normal"
                    >
                        {value ? value.toLocaleDateString() : "Select date"}
                        <ChevronDownIcon/>
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                    <Calendar
                        mode="single"
                        selected={value}
                        captionLayout="dropdown"
                        defaultMonth={value}
                        disabled={{after: new Date()}}
                        onSelect={(date) => {
                            if (date) onChange?.(date)
                            setOpen(false)
                        }}
                    />
                </PopoverContent>
            </Popover>
        </div>
    )
}
