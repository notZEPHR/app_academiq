"use client"

import {useState} from 'react'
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
import {useNetwork} from "@/components/providers/network-provider";

type formSchema = z.infer<typeof updatePasswordSchema>

type PasswordFields =
    | "currentPassword"
    | "newPassword"
    | "confirmPassword"


interface PasswordUpdateFormProps {
    className?: string;
    orgId?: string;
}

const PasswordUpdateForm = ({className, orgId}: PasswordUpdateFormProps) => {
    const {isOnline} = useNetwork();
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
        mutationKey: ["user-password-update", orgId],
        onSuccess: () => {
            toast.success("Password updated successfully.");
            form.reset();
            queryClient.invalidateQueries({queryKey: ["accounts", orgId]})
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
                        <div className="space-y-2">
                            <Controller
                                name="currentPassword"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field>
                                        <FieldLabel>Current Password</FieldLabel>
                                        <div className="relative">
                                            <Input
                                                {...field}
                                                id="currentPassword"
                                                type={showPassword["currentPassword"] ? "text" : "password"}
                                                placeholder="Enter the current password"
                                                aria-invalid={fieldState.invalid}
                                                aria-describedby={
                                                    fieldState.invalid ? "current-password-error" : undefined
                                                }
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword((prev) => ({
                                                        ...prev,
                                                        ["currentPassword"]: !prev["currentPassword"],
                                                    }))
                                                }
                                                disabled={isPending}
                                                className="absolute inset-y-0 z-1 right-3 flex items-center text-muted-foreground hover:text-primary cursor-pointer"
                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                                title={showPassword ? "Hide password" : "Show password"}
                                            >
                                                {showPassword["currentPassword"] ? (
                                                    <EyeOff className="h-4 w-4"/>
                                                ) : (
                                                    <Eye className="h-4 w-4"/>
                                                )}
                                            </button>
                                        </div>
                                        {fieldState.invalid && (
                                            <FieldError
                                                id="current-password-error"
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
                                name="newPassword"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field>
                                        <FieldLabel>New Password</FieldLabel>
                                        <div className="relative">
                                            <Input
                                                {...field}
                                                id="newPassword"
                                                type={showPassword["newPassword"] ? "text" : "password"}
                                                placeholder="Enter your new password"
                                                aria-invalid={fieldState.invalid}
                                                aria-describedby={
                                                    fieldState.invalid ? "new-password-error" : undefined
                                                }
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword((prev) => ({
                                                        ...prev,
                                                        ["newPassword"]: !prev["newPassword"],
                                                    }))
                                                }
                                                disabled={isPending}
                                                className="absolute inset-y-0 z-1 right-3 flex items-center text-muted-foreground hover:text-primary cursor-pointer"
                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                                title={showPassword ? "Hide password" : "Show password"}
                                            >
                                                {showPassword["newPassword"] ? (
                                                    <EyeOff className="h-4 w-4"/>
                                                ) : (
                                                    <Eye className="h-4 w-4"/>
                                                )}
                                            </button>
                                        </div>
                                        {fieldState.invalid && (
                                            <FieldError
                                                id="new-password-error"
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
                                name="confirmPassword"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field>
                                        <FieldLabel>Confirm New Password</FieldLabel>
                                        <div className="relative">
                                            <Input
                                                {...field}
                                                id="confirmPassword"
                                                type={showPassword["confirmPassword"] ? "text" : "password"}
                                                placeholder="Confirm your new password"
                                                aria-invalid={fieldState.invalid}
                                                aria-describedby={
                                                    fieldState.invalid ? "confirm-password-error" : undefined
                                                }
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword((prev) => ({
                                                        ...prev,
                                                        ["confirmPassword"]: !prev["confirmPassword"],
                                                    }))
                                                }
                                                disabled={isPending}
                                                className="absolute inset-y-0 z-1 right-3 flex items-center text-muted-foreground hover:text-primary cursor-pointer"
                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                                title={showPassword ? "Hide password" : "Show password"}
                                            >
                                                {showPassword["confirmPassword"] ? (
                                                    <EyeOff className="h-4 w-4"/>
                                                ) : (
                                                    <Eye className="h-4 w-4"/>
                                                )}
                                            </button>
                                        </div>
                                        {fieldState.invalid && (
                                            <FieldError
                                                id="confirm-password-error"
                                                errors={[fieldState.error]}
                                                className="form-error"
                                            />
                                        )}
                                    </Field>
                                )}
                            />
                        </div>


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
                        disabled={isSubmitting || !isOnline}
                    >
                        {!isOnline ? (
                            <p className="text-xs text-yellow-600 font-medium">
                                You must be online to perform this action
                            </p>
                        ) : isSubmitting ? (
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
