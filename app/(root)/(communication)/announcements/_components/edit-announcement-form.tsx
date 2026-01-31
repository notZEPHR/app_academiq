"use client";

import React, {useEffect, useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {editAnnouncementSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {Announcement, Priority} from "@/types/utils";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {categories} from "@/constants/utils";
import {toast} from "sonner";

type FormSchema = z.infer<typeof editAnnouncementSchema>;

type EditAnnouncementFields = keyof FormSchema;

type InputType = "text" | "select" | "date" | "time";

const priorities: Priority[] = ["high", "medium", "low"];

// const classes = [
//     {label: "6A", value: "6A"},
//     {label: "6B", value: "6B"},
//     {label: "6C", value: "6C"},
//     {label: "6D", value: "6D"},
//     {label: "7A", value: "7A"},
//     {label: "7B", value: "7B"},
//     {label: "7C", value: "7C"},
//     {label: "7D", value: "7D"},
// ];
//
// const departments = [
//     {label: "General", value: "general"},
//     {label: "Science", value: "science"},
//     {label: "Business", value: "business"},
//     {label: "Arts", value: "arts"},
// ];

const user_roles = [
    {label: "Admins", value: "admins"},
    {label: "Parents", value: "parents"},
    {label: "Teachers", value: "teachers"},
    {label: "Secretaries", value: "secretaries"},
    {label: "Accountants", value: "accountants"},
];


const inputFields: {
    name: EditAnnouncementFields,
    label: string,
    type: InputType,
    placeholder: string,
}[] = [
    {
        name: "name",
        label: "Announcement Title",
        type: "text",
        placeholder: "Enter title",
    },
    {
        name: "category",
        label: "Announcement For",
        type: "select",
        placeholder: "Select Category",
    },
    {
        name: "group",
        label: "Specify receivers",
        type: "select",
        placeholder: "Select specific category",
    },
    {name: "date", label: "Date", type: "date", placeholder: "Choose Date"},
    {name: "time", label: "Time", type: "time", placeholder: "HH:MM"},
    {
        name: "priority",
        label: "Priority",
        type: "select",
        placeholder: "Choose Priority",
    },
];

interface EditAnnouncementFormProps {
    className?: string;
    initialData?: Announcement;
    onCompleteChange?: (isComplete: boolean) => void;
}

function toInputDate(dateString: string) {
    const d = new Date(dateString);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

export default function EditAnnouncementForm({
                                                 className,
                                                 initialData,
                                                 onCompleteChange,
                                             }: EditAnnouncementFormProps) {
    const [isComplete, setIsComplete] = useState(false);

    // Parse class from Announcement if it's a string, otherwise assume it's already an array
    // const parseClassValue = (classValue: string | string[]): string[] => {
    //     if (Array.isArray(classValue)) return classValue;
    //     if (classValue.trim()) {
    //         // If it's a comma-separated string, split it
    //         return classValue
    //             .split(",")
    //             .map((c) => c.trim())
    //             .filter((c) => c);
    //     }
    //     return [];
    // };

    const defaultValues: FormSchema = initialData
        ? {
            name: initialData.name,
            category: initialData.category,
            // group: parseClassValue(initialData.group as any),
            group: initialData.group,
            date: toInputDate(initialData.date),
            time: initialData.time,
            priority: initialData.priority,
        }
        : {
            name: "",
            category: "",
            group: [],
            date: "",
            time: "",
            priority: "",
        };

    const form = useForm<FormSchema>({
        resolver: zodResolver(editAnnouncementSchema),
        defaultValues,
    });

    // eslint-disable-next-line react-hooks/incompatible-library
    const selectedCategory = form.watch("category");
    const isCategorySelected = selectedCategory == "roles"

    useEffect(() => {
        if (selectedCategory !== "roles") {
            form.setValue("group", []);
            form.clearErrors("group");
        }
    }, [selectedCategory, form]);

    useEffect(() => {
        if (initialData) {
            form.reset({
                name: initialData.name,
                category: initialData.category,
                // group: parseClassValue(initialData.group as any),
                group: initialData.group,
                date: toInputDate(initialData.date),
                time: initialData.time,
                priority: initialData.priority,
            });
        }
    }, [initialData, form]);

    const {isSubmitting} = form.formState;

    const onSubmit = async (data: FormSchema) => {
        if (!initialData?.id) {
            toast.error("Announcement ID is missing");
            return;
        }

        // // Validate group field based on category
        // const requiresGroup =
        //     data.category === "roles"
        //
        // // For categories that require groups, validate that at least one is selected
        // if (requiresGroup && (!data.group || data.group.length === 0)) {
        //     form.setError("group", {
        //         type: "manual",
        //         message: "Please select at least one group",
        //     });
        //     toast.error("Please select at least one group for this category");
        //     return;
        // }

        toast.success("Announcement updated successfully!");
        setTimeout(() => {
            setIsComplete(true);
            onCompleteChange?.(true);
        }, 1000);
    };

    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        if (initialData) {
            form.reset({
                name: initialData.name,
                category: initialData.category,
                // group: parseClassValue(initialData.group as any),
                group: initialData.group,
                date: toInputDate(initialData.date),
                time: initialData.time,
                priority: initialData.priority,
            });
        }
    };

    return (
        <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
            {!isComplete ? (
                <>
                    <AnimatePresence mode="wait">
                        <MotionDiv
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            transition={{duration: 0.3}}
                        >
                            <form
                                onSubmit={form.handleSubmit(onSubmit)}
                                className="space-y-4"
                            >
                                <FieldGroup>
                                    <FieldSet>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            {inputFields.map((i) => (
                                                <div key={i.name} className="space-y-2">
                                                    <Controller
                                                        name={i.name as any}
                                                        control={form.control}
                                                        render={({field, fieldState}) => (
                                                            <Field data-invalid={fieldState.invalid}>
                                                                <FieldLabel>{i.label}</FieldLabel>
                                                                {i.name === "group" ? (
                                                                    <MultiSelector
                                                                        value={field.value || []}
                                                                        options={user_roles}
                                                                        onChange={(val) => field.onChange(val)}
                                                                        disabled={!isCategorySelected}
                                                                    />
                                                                ) : i.name === "category" ||
                                                                i.name === "priority" ? (
                                                                    <Select
                                                                        name={field.name}
                                                                        value={field.value ?? undefined}
                                                                        onValueChange={(value) => {
                                                                            field.onChange(value);
                                                                        }}
                                                                    >
                                                                        <SelectTrigger
                                                                            id={`${i.name}-trigger`}
                                                                            aria-invalid={fieldState.invalid}
                                                                        >
                                                                            <SelectValue
                                                                                placeholder={i.placeholder}
                                                                            />
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            {i.name === "category"
                                                                                ? categories.map((c, index) => (
                                                                                    <SelectItem key={index} value={c}>
                                                                                        {c.charAt(0).toUpperCase() +
                                                                                            c.slice(1)}
                                                                                    </SelectItem>
                                                                                ))
                                                                                : priorities.map((p, index) => (
                                                                                    <SelectItem key={index} value={p}>
                                                                                        {p.charAt(0).toUpperCase() +
                                                                                            p.slice(1)}
                                                                                    </SelectItem>
                                                                                ))}
                                                                        </SelectContent>
                                                                    </Select>
                                                                ) : (
                                                                    <Input
                                                                        {...field}
                                                                        id={i.name}
                                                                        type={i.type}
                                                                        placeholder={i.placeholder}
                                                                        aria-invalid={fieldState.invalid}
                                                                        aria-describedby={
                                                                            fieldState.invalid
                                                                                ? `${i.name}-error`
                                                                                : undefined
                                                                        }
                                                                    />
                                                                )}
                                                                {fieldState.invalid && (
                                                                    <FieldError
                                                                        id={`${i.name}-error`}
                                                                        errors={[fieldState.error]}
                                                                        className="form-error"
                                                                    />
                                                                )}
                                                            </Field>
                                                        )}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex justify-between pt-4">
                                    <Button
                                        className="cursor-pointer"
                                        type="submit"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <CustomLoader/>
                                                &nbsp;Submitting...
                                            </>
                                        ) : (
                                            "Submit"
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </MotionDiv>
                    </AnimatePresence>
                </>
            ) : (
                <MotionDiv
                    initial={{opacity: 0, scale: 0.9}}
                    animate={{opacity: 1, scale: 1}}
                    transition={{duration: 0.5}}
                    className="text-center py-10"
                >
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                        <CheckCircle2 className="h-8 w-8 text-primary"/>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Announcement Updated!</h2>
                    <p className="text-muted-foreground mb-6">
                        The announcement has been successfully updated.
                    </p>
                    <Button className="cursor-pointer" onClick={resetAll}>
                        Edit Again
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}
