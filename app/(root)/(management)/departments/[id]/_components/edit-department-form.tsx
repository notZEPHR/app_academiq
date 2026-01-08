"use client";

import React, {useEffect, useState} from "react";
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
import {editDepartmentSchema} from "@/lib/formSchemas";
import {Separator} from "@/components/ui/separator";
import type {DepartmentBundle} from "./mock-data";

type FormSchema = z.infer<typeof editDepartmentSchema>;

type EditDepartmentFields = keyof FormSchema

type InputType = "text";

const inputFields: {
    name: EditDepartmentFields,
    label: string,
    type: InputType,
    placeholder: string,
}[] = [
    {
        name: "name",
        label: "Department Name",
        type: "text",
        placeholder: "e.g. Science",
    },
    {
        name: "head",
        label: "Head of Department",
        type: "text",
        placeholder: "e.g. Mr.Alex Johnson",
    },
];

interface EditDepartmentFormProps {
    className?: string;
    initialData?: DepartmentBundle["department"];
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function EditDepartmentForm({
                                               className,
                                               initialData,
                                               onCompleteChange,
                                           }: EditDepartmentFormProps) {
    const [isComplete, setIsComplete] = useState(false);

    const defaultValues: FormSchema = initialData
        ? {
            id: initialData.id,
            name: initialData.name,
            head: initialData.head,
        }
        : {
            id: "",
            name: "",
            head: "",
        };

    const form = useForm<FormSchema>({
        resolver: zodResolver(editDepartmentSchema),
        defaultValues,
    });

    useEffect(() => {
        if (initialData) {
            form.reset({
                id: initialData.id,
                name: initialData.name,
                head: initialData.head,
            });
        }
    }, [initialData, form]);

    const {isSubmitting} = form.formState;

    const onSubmit = async (data: FormSchema) => {
        console.log("Updated department data:", data);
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
                name: initialData.name,
                head: initialData.head,
            });
        }
    };

    return (
        <div className={cn("w-full", className)}>
            {!isComplete ? (
                <>
                    <AnimatePresence>
                        <MotionDiv
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            transition={{duration: 0.3}}
                        >
                            <form
                                onSubmit={form.handleSubmit(onSubmit)}
                                className="space-y-4 px-6 pb-6"
                            >
                                <FieldGroup>
                                    <FieldSet>
                                        {inputFields.map((f) => (
                                            <div key={f.name} className="space-y-2">
                                                <Controller
                                                    name={f.name as keyof FormSchema}
                                                    control={form.control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>{f.label}</FieldLabel>
                                                            <Input
                                                                {...field}
                                                                id={f.name}
                                                                type={f.type}
                                                                placeholder={f.placeholder}
                                                                aria-invalid={fieldState.invalid}
                                                                aria-describedby={
                                                                    fieldState.invalid
                                                                        ? `${f.name}-error`
                                                                        : undefined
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

                                <Separator className="my-4"/>
                                <div className="flex justify-end gap-3 pt-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="cursor-pointer"
                                        onClick={resetAll}
                                        disabled={isSubmitting}
                                    >
                                        Reset
                                    </Button>
                                    <Button
                                        className="cursor-pointer"
                                        type="submit"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <CustomLoader/>
                                                &nbsp;Updating...
                                            </>
                                        ) : (
                                            "Update Department"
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
                    className="text-center py-10 px-6"
                >
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                        <CheckCircle2 className="h-8 w-8 text-primary"/>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Department Updated!</h2>
                    <p className="text-muted-foreground mb-6">
                        The department has been successfully updated.
                    </p>
                    <Button className="cursor-pointer" onClick={resetAll}>
                        Edit Again
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}
