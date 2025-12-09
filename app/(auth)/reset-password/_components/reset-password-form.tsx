"use client";

import {useState} from "react";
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

type FormValues = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordForm() {
    const [loading, setLoading] = useState(false);
    const form = useForm<FormValues>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            password: "",
            confirmPassword: "",
        }
    });

    const onSubmit = async (values: FormValues) => {
        setLoading(true);
        try {
            console.log(values);
            // const res = await fetch("/api/auth/forgot-password", {
            //     method: "POST",
            //     headers: {"Content-Type": "application/json"},
            //     body: JSON.stringify(values),
            // });
            // if (!res.ok) throw new Error("Failed to send reset email");
            toast.success("Password changed successfully.");
            form.reset();
        } catch (e: any) {
            toast.error(e.message ?? "Failed to change password. Please try again.");
        } finally {
            setLoading(false);
        }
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
                                <FieldLabel htmlFor="password" className="form-label max-w-[96px] font-normal">New
                                    Password</FieldLabel>
                                <Input
                                    {...field}
                                    id="password"
                                    type="password"
                                    placeholder=""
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
                            disabled={loading}
                            aria-busy={loading}
                        >
                            {loading ? (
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
