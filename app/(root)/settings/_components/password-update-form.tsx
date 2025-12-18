"use client"

import React from 'react'
import {updatePasswordSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import CustomLoader from "@/components/custom-loader";
import {Save} from "lucide-react";
import {toast} from "sonner";

type formSchema = z.infer<typeof updatePasswordSchema>

type PasswordUpdateFields = keyof formSchema;

type InputType = "password";

const inputFields: {
    name: PasswordUpdateFields,
    label: string,
    type: InputType,
    placeholder: string,
}[] = [
    {name: "currentPassword", label: "Current Password", type: "password", placeholder: ""},
    {name: "newPassword", label: "New Password", type: "password", placeholder: ""},
    {name: "confirmPassword", label: "Confirm New Password", type: "password", placeholder: ""},
];

interface PasswordUpdateFormProps {
    className?: string;
}

const PasswordUpdateForm = ({className}: PasswordUpdateFormProps) => {

    const defaultValues: formSchema = {
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    };

    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(updatePasswordSchema),
        defaultValues,
    });

    const {isSubmitting} = form.formState;

    // Form Submission
    const onSubmit = async (data: formSchema) => {
        console.log("The data is:", data);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        toast.success("Password updated");
    };

    return (
        <div className={className}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FieldGroup>
                    <FieldSet>
                        {inputFields.map((i) => (
                            <div key={i.name} className="space-y-2">
                                <Controller
                                    name={i.name as any}
                                    control={form.control}
                                    render={({field, fieldState}) => (
                                        <Field>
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
                                <CustomLoader className="h-4 w-4"/>
                                &nbsp;Updating...
                            </>
                        ) : (
                            <>
                                <Save className="h-4 w-4"/> Update Password
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    )
}
export default PasswordUpdateForm
