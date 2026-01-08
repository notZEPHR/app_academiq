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
import {addAnnouncementSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {categories} from "@/constants/utils";
import {Announcement, AnnouncementCategory, Priority} from "@/types/utils";
import {useAnnouncementStore} from "@/lib/store/announcement-store";


type formSchema = z.infer<typeof addAnnouncementSchema>

type AddAnnouncementFields = keyof formSchema;

type InputType = "text" | "select" | "date";

const priorities: Priority[] = ["high", "medium", "low"];

const classes = [
    {label: "6A", value: "6A"},
    {label: "6B", value: "6B"},
    {label: "6C", value: "6C"},
    {label: "6D", value: "6D"},
    {label: "7A", value: "7A"},
    {label: "7B", value: "7B"},
    {label: "7C", value: "7C"},
    {label: "7D", value: "7D"},
];

const departments = [
    {label: "General", value: "general"},
    {label: "Science", value: "science"},
    {label: "Business", value: "business"},
    {label: "Arts", value: "arts"},
];

const user_roles = [
    {label: "Admins", value: "admins"},
    {label: "Parents", value: "parents"},
    {label: "Teachers", value: "teachers"},
    {label: "Secretaries", value: "secretaries"},
    {label: "Accountants", value: "accountants"},
];

const inputFields: {
    name: AddAnnouncementFields,
    label: string,
    type: InputType,
    placeholder: string,
}[] = [
    {name: "name", label: "Announcement Title", type: "text", placeholder: "Enter title"},
    {name: "category", label: "Announcement For", type: "select", placeholder: "Select Category"},
    {name: "group", label: "Specify receivers", type: "select", placeholder: "Select specific category"},
    {name: "date", label: "Date", type: "date", placeholder: "Choose Date"},
    {name: "priority", label: "Priority", type: "select", placeholder: "Choose Priority"},
];

interface AnnouncementFormProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function AddAnnouncementForm({className, onCompleteChange}: AnnouncementFormProps) {
    const [isComplete, setIsComplete] = useState(false);
    const addAnnouncements = useAnnouncementStore((state) => state.addAnnouncements);


    const defaultValues: formSchema = {
        name: "",
        category: "",
        group: [],
        date: "",
        priority: "",
    };


    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(addAnnouncementSchema),
        defaultValues,
    });

    // eslint-disable-next-line react-hooks/incompatible-library
    const selectedCategory = form.watch("category")
    const isCategorySelected = selectedCategory == "departments" || selectedCategory == "classes" || selectedCategory == "user_roles"

    useEffect(() => {
        if (selectedCategory !== "departments" && selectedCategory !== "classes" && selectedCategory !== "user_roles") {
            form.setValue("group", [])
        }
    }, [selectedCategory, form]);

    const {isSubmitting} = form.formState;

    // Form Submission
    const onSubmit = (data: formSchema) => {
        if (!data.name || !data.date || !data.category || !data.group || !data.priority) {
            return;
        }

        const newAnnouncement: Announcement = {
            id: new Date().toISOString(),
            name: data.name,
            date: data.date,
            category: data.category as AnnouncementCategory,
            group: Array.isArray(data.group)
                ? data.group
                : [data.group],
            priority: data.priority as Priority,
            unread: false,
        };

        addAnnouncements(newAnnouncement);

        setTimeout(() => {
            setIsComplete(true);
            onCompleteChange?.(true);
        }, 1000);
    };

    // Reset all steps and form data
    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        form.reset({});
    }

    return (
        <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
            {!isComplete ? (
                <>
                    {/* Form */}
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
                                                                        options={selectedCategory === "departments"
                                                                            ? departments
                                                                            : selectedCategory === "classes"
                                                                                ? classes
                                                                                : user_roles}
                                                                        onChange={(val) => field.onChange(val)}
                                                                        disabled={!isCategorySelected}

                                                                    />
                                                                ) : (
                                                                    i.name === "category" || i.name === "priority" ? (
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
                                                                                    placeholder={i.placeholder}/>
                                                                            </SelectTrigger>
                                                                            <SelectContent>
                                                                                {i.name === "category" ? (
                                                                                    categories.map((c, index) => (
                                                                                        <SelectItem
                                                                                            key={index}
                                                                                            value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}
                                                                                        </SelectItem>
                                                                                    ))
                                                                                ) : (
                                                                                    priorities.map((p, index) => (
                                                                                        <SelectItem key={index}
                                                                                                    value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</SelectItem>
                                                                                    ))
                                                                                )}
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
                                                                                fieldState.invalid ? `${i.name}-error` : undefined
                                                                            }
                                                                        />
                                                                    )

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
                                    <Button className="cursor-pointer" type="submit" disabled={isSubmitting}>
                                        {isSubmitting ? (
                                            <>
                                                <CustomLoader/>&nbsp;Submitting...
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
                    <h2 className="text-2xl font-bold mb-2">Announcement Created!</h2>
                    <p className="text-muted-foreground mb-6">
                        Announcement has been published successfully.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Create another.
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}
