"use client";

import {ChevronDown} from "lucide-react";
import * as React from "react";
import {
    Combobox,
    ComboboxAnchor,
    ComboboxBadgeItem,
    ComboboxBadgeList,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxTrigger,
} from "@/components/ui/combobox";

interface Classes {
    label: string;
    value: string;
}

interface MultiSelectorProps {
    classes: Classes[];
    value: string[];
    onChange: (value: string[]) => void;
}

export function MultiSelector({
                                  classes,
                                  value,
                                  onChange,
                              }: MultiSelectorProps) {
    return (
        <Combobox
            value={value}
            onValueChange={onChange}
            className="w-[400px]"
            multiple
            autoHighlight
        >
            {/*<ComboboxLabel>Tricks</ComboboxLabel>*/}
            <ComboboxAnchor className="h-full min-h-10 flex-wrap px-3 py-2 z-20">
                <ComboboxBadgeList>
                    {value.map((item) => {
                        const option = classes.find((cls) => cls.value === item);
                        if (!option) return null;

                        return (
                            <ComboboxBadgeItem key={item} value={item}>
                                {option.label}
                            </ComboboxBadgeItem>
                        );
                    })}
                </ComboboxBadgeList>
                <ComboboxInput
                    placeholder="Select classes..."
                    className="h-auto min-w-20 flex-1"
                />
                <ComboboxTrigger className="absolute top-3 right-2">
                    <ChevronDown className="h-4 w-4"/>
                </ComboboxTrigger>
            </ComboboxAnchor>
            <ComboboxContent
                className="pointer-events-auto"
            >
                <ComboboxEmpty>No classes found.</ComboboxEmpty>
                {classes.map((cls) => (
                    <ComboboxItem key={cls.value} value={cls.value}>
                        {cls.label}
                    </ComboboxItem>
                ))}
            </ComboboxContent>
        </Combobox>
    );
}
