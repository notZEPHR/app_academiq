"use client"

import React, {useState} from 'react'
import {updatePasswordSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import CustomLoader from "@/components/custom-loader";
import {Eye, EyeOff, Save} from "lucide-react";
import {toast} from "sonner";
import {Checkbox} from "@/components/ui/checkbox";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {updateUserPassword} from "@/lib/actions/user-actions";

type formSchema = z.infer<typeof updatePasswordSchema>

type PasswordUpdateFields = keyof formSchema;

type PasswordFields =
    | "currentPassword"
    | "newPassword"
    | "confirmPassword"

const inputFields: {
    name: PasswordFields,
    label: string,
    placeholder: string,
}[] = [
    {name: "currentPassword", label: "Current Password", placeholder: ""},
    {name: "newPassword", label: "New Password", placeholder: ""},
    {name: "confirmPassword", label: "Confirm New Password", placeholder: ""},
];

interface PasswordUpdateFormProps {
    className?: string;
}

const PasswordUpdateForm = ({className}: PasswordUpdateFormProps) => {
    const [showPassword, setShowPassword] = useState<Record<PasswordFields, boolean>>({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false
    });

    const defaultValues: formSchema = {
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
        revokeOtherSessions: true,
    };

    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(updatePasswordSchema),
        defaultValues,
    });

    const {isSubmitting} = form.formState;

    // Form Submission
    const queryClient = useQueryClient()
    const {mutate, isPending} = useMutation({
        mutationFn: (data: formSchema) => updateUserPassword({data}),
        mutationKey: ["user-password-update"],
        onSuccess: () => {
            toast.success("Password updated successfully.");
            form.reset();
            queryClient.invalidateQueries({queryKey: ["accounts"]})
        },
        onError: error => {
            toast.error(error.message || "Failed to change password")
        }
    })
    const onSubmit = (data: formSchema) => {
        mutate(data)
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
                                            <div className="relative">
                                                <Input
                                                    {...field}
                                                    id={i.name}
                                                    type={showPassword[i.name] ? "text" : "password"}
                                                    placeholder={i.placeholder}
                                                    aria-invalid={fieldState.invalid}
                                                    aria-describedby={
                                                        fieldState.invalid ? `${i.name}-error` : undefined
                                                    }
                                                />
                                                <Button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowPassword((prev) => ({
                                                            ...prev,
                                                            [i.name]: !prev[i.name],
                                                        }))
                                                    }
                                                    disabled={isPending}
                                                    className="absolute inset-y-0 z-1 right-3 flex items-center text-muted-foreground hover:text-primary cursor-pointer"
                                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                                    title={showPassword ? "Hide password" : "Show password"}
                                                >
                                                    {showPassword[i.name] ? (
                                                        <EyeOff className="h-4 w-4"/>
                                                    ) : (
                                                        <Eye className="h-4 w-4"/>
                                                    )}
                                                </Button>
                                            </div>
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
                        <Controller
                            name="revokeOtherSessions"
                            control={form.control}
                            render={({field, fieldState}) => (
                                <Field>
                                    <div className="flex gap-2">
                                        <Checkbox
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                            className="h-5 w-5 shrink-0"
                                        />
                                        <FieldLabel>Log out other sessions</FieldLabel>
                                    </div>
                                    {fieldState.invalid && (
                                        <FieldError
                                            id="revokeOtherSessions-error"
                                            errors={[fieldState.error]}
                                            className="form-error"
                                        />
                                    )}
                                </Field>
                            )}
                        />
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
