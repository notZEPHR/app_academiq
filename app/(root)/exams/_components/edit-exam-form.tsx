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
import {editExamSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {Exam} from "@/types/utils";

type FormSchema = z.infer<typeof editExamSchema>;

type EditExamFields = keyof FormSchema

type InputType = "text" | "date" | "select";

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

const inputFields: {
    name: EditExamFields,
    label: string,
    type: InputType,
    placeholder: string,
}[] = [
    {name: "type", label: "Exam Type", type: "text", placeholder: "Enter exam type"},
    {name: "class", label: "Class", type: "select", placeholder: "Add Class"},
    {name: "date", label: "Exam Date", type: "date", placeholder: "Add Exam Date"},
    {name: "status", label: "Exam Status", type: "text", placeholder: "Enter the exam status"},
];

interface EditExamFormProps {
    className?: string;
    initialData?: Exam;
    onCompleteChange?: (isComplete: boolean) => void;
}

function toInputDate(dateString: string) {
    const d = new Date(dateString);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

export default function EditExamForm({className, initialData, onCompleteChange}: EditExamFormProps) {
    const [isComplete, setIsComplete] = useState(false);

    // Parse class from Exam if it's a string, otherwise assume it's already an array
    const parseClassValue = (classValue: string | string[]): string[] => {
        if (Array.isArray(classValue)) return classValue;
        if (classValue.trim()) {
            // If it's a comma-separated string, split it
            return classValue.split(',').map(c => c.trim()).filter(c => c);
        }
        return [];
    };

    const defaultValues: FormSchema = initialData ? {
        id: initialData.id,
        type: initialData.name,
        class: parseClassValue(initialData.class as string),
        date: toInputDate(initialData.date),
        status: initialData.status,
    } : {
        id: "",
        type: "",
        class: [],
        date: "",
        status: "upcoming",
    };

    const form = useForm<FormSchema>({
        resolver: zodResolver(editExamSchema),
        defaultValues,
    });

    useEffect(() => {
        if (initialData) {
            form.reset({
                id: initialData.id,
                type: initialData.name,
                class: parseClassValue(initialData.class as string),
                date: toInputDate(initialData.date),
                status: initialData.status,
            });
        }
    }, [initialData, form]);

    const {isSubmitting} = form.formState;

    const onSubmit = async (data: FormSchema) => {
        console.log("Updated exam data:", data);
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
                id: initialData.id,
                type: initialData.name,
                class: parseClassValue(initialData.class as string),
                date: toInputDate(initialData.date),
                status: initialData.status,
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
                                        {inputFields.map((i) => (
                                            <div key={i.name} className="space-y-2">
                                                <Controller
                                                    name={i.name}
                                                    control={form.control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>{i.label}</FieldLabel>
                                                            {i.name === "class" ? (
                                                                <MultiSelector
                                                                    value={Array.isArray(field.value) ? field.value : []}
                                                                    options={classes}
                                                                    onChange={(val) => field.onChange(val)}
                                                                />
                                                            ) : (
                                                                i.name === "status" ? (
                                                                    <Input
                                                                        {...field}
                                                                        id={i.name}
                                                                        type={i.type}
                                                                        readOnly
                                                                        aria-disabled
                                                                        placeholder={i.placeholder}
                                                                    />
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
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex justify-end gap-3 pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="cursor-pointer"
                                        onClick={resetAll}
                                        disabled={isSubmitting}
                                    >
                                        Reset
                                    </Button>
                                    <Button className="cursor-pointer" type="submit" disabled={isSubmitting}>
                                        {isSubmitting ? (
                                            <>
                                                <CustomLoader/>&nbsp;Updating...
                                            </>
                                        ) : (
                                            "Update Exam"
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
                    <h2 className="text-2xl font-bold mb-2">Exam Updated!</h2>
                    <p className="text-muted-foreground mb-6">
                        The exam has been successfully updated.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Edit Again
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}

