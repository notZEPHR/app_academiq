"use client";

import React, {useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {addExamSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";


type formSchema = z.infer<typeof addExamSchema>

type AddClassFields = keyof formSchema;

type InputType = "text" | "select" | "date";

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
    name: AddClassFields,
    label: string,
    type: InputType,
    placeholder: string,
}[] = [
    {name: "type", label: "Exam Type", type: "text", placeholder: "Enter exam type"},
    {name: "class", label: "Class", type: "select", placeholder: "Add Class"},
    {name: "date", label: "Exam Date", type: "date", placeholder: "Add Exam Date"},
    {name: "status", label: "Exam Status", type: "text", placeholder: "Enter the exam status"},
];

interface ClassFormProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function AddClassForm({className, onCompleteChange}: ClassFormProps) {
    const [isComplete, setIsComplete] = useState(false);

    const defaultValues: formSchema = {
        type: "",
        class: [],
        date: "",
        status: "upcoming",
    };

    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(addExamSchema),
        defaultValues,
    });

    const {isSubmitting} = form.formState;

    // Form Submission
    const onSubmit = (data: formSchema) => {
        console.log("The data is:", data)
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
                                        {inputFields.map((i) => (
                                            <div key={i.name} className="space-y-2">
                                                <Controller
                                                    name={i.name as any}
                                                    control={form.control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>{i.label}</FieldLabel>
                                                            {i.name === "class" ? (
                                                                <MultiSelector
                                                                    value={field.value || []}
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
                    <h2 className="text-2xl font-bold mb-2">Exam Scheduled!</h2>
                    <p className="text-muted-foreground mb-6">
                        Examination has been successfully scheduled.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Start Over
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}
