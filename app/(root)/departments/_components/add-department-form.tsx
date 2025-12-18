"use client";

import React, {useState} from "react";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";

import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {CheckCircle2} from "lucide-react";
import {addDepartmentSchema} from "@/lib/formSchemas";


type DepartmentFormValues = z.infer<typeof addDepartmentSchema>;

type AddDepartmentFields = keyof DepartmentFormValues;

type InputType = "text";

const inputFields: {
    name: AddDepartmentFields,
    label: string,
    type: InputType,
    placeholder: string,
}[] = [
    {name: "name", label: "Department Name", type: "text", placeholder: "e.g. Science"},
    {name: "head", label: "Head of Department", type: "text", placeholder: "e.g. Mr.Alex Johnson"},
];

interface AddDepartmentFormProps {
    className?: string;
    submitLabel?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

const defaultValues: DepartmentFormValues = {
    name: "",
    head: "",
};

export default function AddDepartmentForm({
                                              className,
                                              submitLabel = "Submit",
                                              onCompleteChange,
                                          }: AddDepartmentFormProps) {
    const [isComplete, setIsComplete] = useState(false);

    const form = useForm<DepartmentFormValues>({
        resolver: zodResolver(addDepartmentSchema),
        defaultValues,
    });

    const {isSubmitting} = form.formState;

    const onSubmit = () => {
        // In a real app this is where you'd call your API/mutation
        setTimeout(() => {
            setIsComplete(true);
            onCompleteChange?.(true);
        }, 1000);
    };

    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        form.reset({});
    };

    return (
        <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
            {!isComplete ? (
                <>
                    <AnimatePresence>
                        <MotionDiv
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            transition={{duration: 0.3}}
                        >
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FieldGroup>
                                    <FieldSet>
                                        {inputFields.map((f, index) => (
                                            <div key={index} className="space-y-2">
                                                <Controller
                                                    name={f.name as any}
                                                    control={form.control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>{f.label}</FieldLabel>
                                                            <Input
                                                                {...field}
                                                                id={f.label}
                                                                type={f.type}
                                                                placeholder={f.placeholder}
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid ? `${f.name}-error` : undefined
                                                                }
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id={`${f.name}-error`}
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

                                <div className="flex justify-end pt-4">
                                    <Button className="cursor-pointer" type="submit" disabled={isSubmitting}>
                                        {isSubmitting ? (
                                            <>
                                                <CustomLoader/>&nbsp;Saving...
                                            </>
                                        ) : (
                                            submitLabel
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
                    <h2 className="text-2xl font-bold mb-2">Department saved!</h2>
                    <p className="text-muted-foreground mb-6">
                        Your department details have been recorded. You can close this dialog or add another one.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Add Another
                    </Button>
                </MotionDiv>
            )}

        </div>
    );
}


