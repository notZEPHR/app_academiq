"use client";

import {useState} from "react";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {z} from "zod";
import Link from "next/link";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {toast} from "sonner";
import {Field, FieldDescription, FieldError, FieldGroup, FieldLabel,} from "@/components/ui/field";
import CustomLoader from "@/components/custom-loader";
import {forgotPasswordSchema} from "@/lib/formSchemas";
import {authClient} from "@/lib/auth/auth-client";

type FormValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordForm() {
    const [sent, setSent] = useState(false);
    const form = useForm<FormValues>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: "",
        }
    });

    const {isSubmitting} = form.formState

    const onSubmit = async (values: FormValues) => {
        await authClient.requestPasswordReset({
            ...values,
            redirectTo: "/reset-password"
        }, {
            onError: (error) => {
                toast.error(error.error.message ?? "Failed to send reset email");
            },
            onSuccess: () => {
                form.reset()
                toast.success("Password reset link has been sent to your email");
                setSent(true);
            }
        })
    };

    if (sent) {
        return (
            <div className="flex flex-col gap-6">
                <div className="flex flex-col items-center gap-1 text-center">
                    <h1 className="text-2xl font-bold">Check your email</h1>
                    <p className="text-muted-foreground text-sm text-balance">
                        We have sent a password reset link to your email address.
                    </p>
                </div>
                <Button asChild className="w-full">
                    <Link href="/sign-in">Back to login</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            <form
                onSubmit={form.handleSubmit(onSubmit)}
            >
                <FieldGroup>
                    <div className="flex flex-col items-center gap-1 text-center">
                        <h1 className="text-3xl font-bold">Forgot password</h1>
                        <p className="text-muted-foreground text-sm text-balance">
                            Enter your email to receive a reset link.
                        </p>
                    </div>
                    <Controller
                        name="email"
                        control={form.control}
                        render={({field, fieldState}) => (
                            <Field data-invalid={fieldState.invalid} className="input-group w-full">
                                <FieldLabel htmlFor="email"
                                            className="form-label max-w-[43px] font-normal">Email</FieldLabel>
                                <Input
                                    {...field}
                                    id="email"
                                    type="email"
                                    className="form-input"
                                    placeholder=" "
                                    aria-invalid={fieldState.invalid}
                                    aria-describedby={
                                        fieldState.invalid ? "email-forget-password-error" : undefined
                                    }
                                />
                                {fieldState.invalid && (
                                    <FieldError
                                        id="email-sign-in-error"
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
                                    <p>Sending...</p>
                                </>
                            ) : (
                                "Send reset link"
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
