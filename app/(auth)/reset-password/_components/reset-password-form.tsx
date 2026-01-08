"use client";

import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {z} from "zod";
import Link from "next/link";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {toast} from "sonner";
import {resetPasswordSchema} from "@/lib/formSchemas";
import {Field, FieldDescription, FieldError, FieldGroup, FieldLabel,} from "@/components/ui/field";
import CustomLoader from "@/components/custom-loader";
import {authClient} from "@/lib/auth/auth-client";

type FormValues = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordForm({token}: { token: string }) {
    const form = useForm<FormValues>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            password: "",
            confirmPassword: "",
        }
    });

    const {isSubmitting} = form.formState;

    const onSubmit = async (values: FormValues) => {
        const {password: newPassword} = values
        await authClient.resetPassword({
            newPassword,
            token,
        }, {
            onError: (error) => {
                toast.error(error.error.message ?? "Failed to reset password");
            },
            onSuccess: () => {
                form.reset()
                toast.success("Password reset successfully.");
            }
        })
    };

    return (
        <div className="flex flex-col gap-6">
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <FieldGroup>
                    <div className="flex flex-col items-center gap-1 text-center">
                        <h1 className="text-3xl font-bold">Reset password</h1>
                        <p className="text-muted-foreground text-sm text-balance">
                            Change your password.
                        </p>
                    </div>
                    <Controller
                        name="password"
                        control={form.control}
                        render={({field, fieldState}) => (
                            <Field data-invalid={fieldState.invalid} className="input-group w-full">
                                <FieldLabel htmlFor="password" className="form-label max-w-24 font-normal">New
                                    Password</FieldLabel>
                                <Input
                                    {...field}
                                    id="password"
                                    type="password"
                                    className="form-input"
                                    placeholder=" "
                                    aria-invalid={fieldState.invalid}
                                    aria-describedby={
                                        fieldState.invalid ? "password-change-error" : undefined
                                    }
                                />
                                {fieldState.invalid && (
                                    <FieldError
                                        id="password-change-error"
                                        errors={[fieldState.error]}
                                        className="form-error"
                                    />
                                )}
                                {/* <div className="error-container"></div> */}
                            </Field>
                        )}
                    />
                    <Controller
                        name="confirmPassword"
                        control={form.control}
                        render={({field, fieldState}) => (
                            <Field data-invalid={fieldState.invalid} className="input-group w-full">
                                <FieldLabel htmlFor="confirmPassword" className="form-label max-w-[120px] font-normal">Confirm
                                    Password</FieldLabel>
                                <Input
                                    {...field}
                                    id="confirmPassword"
                                    type="password"
                                    placeholder=""
                                    aria-invalid={fieldState.invalid}
                                    aria-describedby={
                                        fieldState.invalid ? "password-confirm-error" : undefined
                                    }
                                />
                                {fieldState.invalid && (
                                    <FieldError
                                        id="password-confirm-error"
                                        errors={[fieldState.error]}
                                        className="form-error"
                                    />
                                )}
                                {/* <div className="error-container"></div> */}
                            </Field>
                        )}
                    />
                    <Field>
                        <Button
                            type="submit"
                            className="w-full cursor-pointer"
                            disabled={isSubmitting}
                            aria-busy={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <CustomLoader/>
                                    <p>Updating...</p>
                                </>
                            ) : (
                                "Change password"
                            )}
                        </Button>
                    </Field>
                    <FieldDescription className="text-center">
                        <Link href="/sign-in" className="hover:underline">
                            Back to login
                        </Link>
                    </FieldDescription>
                </FieldGroup>
            </form>
        </div>
    );
}
