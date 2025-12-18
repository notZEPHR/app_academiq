"use client"

import React, {useState} from 'react'
import {uploadFinanceRecordSchema} from "@/lib/formSchemas";
import z from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {cn} from "@/lib/utils";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import CustomLoader from "@/components/custom-loader";
import {CheckCircle2} from "lucide-react";

type formSchema = z.infer<typeof uploadFinanceRecordSchema>

type FinanceRecordField = keyof formSchema

const inputFields: {
    name: FinanceRecordField,
    label: string,
    type: string,
    placeholder: string,
}[] = [
    {name: "name", label: "Name", type: "text", placeholder: "Enter name"},
    {name: "amount", label: "Amount", type: "text", placeholder: "Enter amount"},
    {name: "date", label: "Date", type: "date", placeholder: "Add Date"},
];

const types = [
    {name: "Salary", value: "salary"},
    {name: "Expense", value: "expense"},
    {name: "Fee", value: "fee"},
]

const categories = [
    {name: "Teaching Staff", value: "teaching"},
    {name: "Non-Teaching Staff", value: "non-teaching"},
]

interface RecordFormProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

const AddFinanceRecordForm = ({className, onCompleteChange}: RecordFormProps) => {
    const [isComplete, setIsComplete] = useState(false);

    const classes = ["7A", "7B", "7C"];

    const defaultValues: formSchema = {
        type: "",
        category: "",
        name: "",
        class: "",
        amount: "",
        date: "",
        status: "unpaid",
    };


    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(uploadFinanceRecordSchema),
        defaultValues,
    });

    // eslint-disable-next-line react-hooks/incompatible-library
    const selectedType = form.watch("type");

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
        form.reset(defaultValues);
    }

    return (
        <div className={cn("contents", className)}>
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
                                            <div className="space-y-2">
                                                <Controller
                                                    name="type"
                                                    control={form.control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>Record Type</FieldLabel>
                                                            <Select
                                                                name={field.name}
                                                                value={field.value}
                                                                onValueChange={field.onChange}
                                                            >
                                                                <SelectTrigger id="type-trigger" className="w-full">
                                                                    <SelectValue placeholder="Choose record type"/>
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {types.map((t) => (
                                                                        <SelectItem key={t.value}
                                                                                    value={t.value}>{t.name}</SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id="type-error"
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    )}
                                                />
                                            </div>

                                            {selectedType === "salary" && (
                                                <div className="space-y-2">
                                                    <Controller
                                                        name="category"
                                                        control={form.control}
                                                        render={({field, fieldState}) => (
                                                            <Field data-invalid={fieldState.invalid}>
                                                                <FieldLabel>Staff Category</FieldLabel>
                                                                <Select
                                                                    name={field.name}
                                                                    value={field.value}
                                                                    onValueChange={field.onChange}
                                                                >
                                                                    <SelectTrigger id="category-trigger"
                                                                                   className="w-full">
                                                                        <SelectValue placeholder="Choose staff"/>
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {categories.map((c) => (
                                                                            <SelectItem key={c.value}
                                                                                        value={c.value}>{c.name}</SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                                {fieldState.invalid && (
                                                                    <FieldError
                                                                        id="category-error"
                                                                        errors={[fieldState.error]}
                                                                        className="form-error"
                                                                    />
                                                                )}
                                                            </Field>
                                                        )}
                                                    />
                                                </div>
                                            )}

                                            {selectedType === "" ? null : inputFields.map((i) => (
                                                <div key={i.name} className="space-y-2">
                                                    <Controller
                                                        name={i.name}
                                                        control={form.control}
                                                        render={({field, fieldState}) => (
                                                            <Field data-invalid={fieldState.invalid}>
                                                                <FieldLabel>{i.label}</FieldLabel>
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

                                            {selectedType === "fee" && (
                                                <>
                                                    <div className="space-y-2">
                                                        <Controller
                                                            name="class"
                                                            control={form.control}
                                                            render={({field, fieldState}) => (
                                                                <Field data-invalid={fieldState.invalid}>
                                                                    <FieldLabel>Class</FieldLabel>
                                                                    <Select
                                                                        name={field.name}
                                                                        value={field.value}
                                                                        onValueChange={field.onChange}
                                                                    >
                                                                        <SelectTrigger id="class-trigger"
                                                                                       className="w-full">
                                                                            <SelectValue placeholder="Choose class"/>
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            {classes.map((cls, index) => (
                                                                                <SelectItem key={index}
                                                                                            value={cls}>{cls}</SelectItem>
                                                                            ))}
                                                                        </SelectContent>
                                                                    </Select>
                                                                    {fieldState.invalid && (
                                                                        <FieldError
                                                                            id="class-error"
                                                                            errors={[fieldState.error]}
                                                                            className="form-error"
                                                                        />
                                                                    )}
                                                                </Field>
                                                            )}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Controller
                                                            name="status"
                                                            control={form.control}
                                                            render={({field, fieldState}) => (
                                                                <Field data-invalid={fieldState.invalid}>
                                                                    <FieldLabel>Fee Payment Status</FieldLabel>
                                                                    <Select
                                                                        name={field.name}
                                                                        value={field.value}
                                                                        onValueChange={field.onChange}
                                                                    >
                                                                        <SelectTrigger id="status-trigger"
                                                                                       className="w-full">
                                                                            <SelectValue placeholder="Choose status"/>
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            <SelectItem value="paid">Paid</SelectItem>
                                                                            <SelectItem value="unpaid">Not
                                                                                Paid</SelectItem>
                                                                        </SelectContent>
                                                                    </Select>
                                                                    {fieldState.invalid && (
                                                                        <FieldError
                                                                            id="status-error"
                                                                            errors={[fieldState.error]}
                                                                            className="form-error"
                                                                        />
                                                                    )}
                                                                </Field>
                                                            )}
                                                        />
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex justify-between pt-4">
                                    <Button className="cursor-pointer" type="submit"
                                            disabled={isSubmitting || selectedType === ""}>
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
                    <h2 className="text-2xl font-bold mb-2">Record Uploaded!</h2>
                    <p className="text-muted-foreground mb-6">
                        Finance record has been successfully uploaded.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Upload another
                    </Button>
                </MotionDiv>
            )}
        </div>
    )
}
export default AddFinanceRecordForm
