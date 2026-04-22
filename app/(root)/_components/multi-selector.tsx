"use client";

import {ChevronDown} from "lucide-react";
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
import {cn} from "@/lib/utils";

interface Option {
    label: string;
    value: string;
}

interface MultiSelectorProps {
    options?: Option[];
    value: string[];
    onChange: (value: string[]) => void;
    className?: string;
    disabled?: boolean;
    loading?: boolean;
    type?: string
}

export function MultiSelector({
                                  options,
                                  value,
                                  onChange,
                                  className,
                                  disabled,
                                  loading,
                                  type
                              }: MultiSelectorProps) {
    return (
        <Combobox
            value={value}
            onValueChange={onChange}
            className={cn("w-[400px]", className)}
            multiple
            autoHighlight
            disabled={disabled}
            onFilter={(optionValues, inputValue) => {
                if (!options) return optionValues;

                return optionValues.filter((value) => {
                        const option = options.find((opt) => opt.value === value);
                        if (!option) return false;
                        return option.label
                            .toLowerCase()
                            .includes(inputValue.toLowerCase());
                    }
                )
            }}
        >
            {/*<ComboboxLabel>Tricks</ComboboxLabel>*/}
            <ComboboxAnchor className="h-full min-h-10 flex-wrap px-3 py-2 z-20">
                <ComboboxBadgeList>
                    {value.map((item) => {
                        const option = options?.find((opt) => opt.value === item);
                        if (!option) return null;

                        return (
                            <ComboboxBadgeItem key={item} value={item}>
                                {option.label}
                            </ComboboxBadgeItem>
                        );
                    })}
                </ComboboxBadgeList>
                <ComboboxInput
                    placeholder={type === "subjects"
                        ? ("Select subjects...")
                        : type === "classes"
                            ? ("Select classes")
                            : type === "teachers"
                                ? ("Select teachers")
                                : ("Select entry...")}
                    className="h-auto min-w-20 flex-1"
                />
                <ComboboxTrigger className="absolute top-3 right-2">
                    <ChevronDown className="h-4 w-4"/>
                </ComboboxTrigger>
            </ComboboxAnchor>
            <ComboboxContent className="pointer-events-auto max-h-[300px] overflow-y-auto">
                <ComboboxEmpty>{type === "subjects" ? "No subject entries found" : "No entries found."}</ComboboxEmpty>
                {(options?.length === 0 && !loading) && (
                    <ComboboxItem value="none" disabled>No entries found</ComboboxItem>)}
                {loading ? (
                    <ComboboxItem value="loading" disabled>
                        Loading...
                    </ComboboxItem>
                ) : (
                    options?.map((opt) => (
                        <ComboboxItem key={opt.value} value={opt.value}>
                            {opt.label}
                        </ComboboxItem>
                    ))
                )}
            </ComboboxContent>
        </Combobox>
    );
}
