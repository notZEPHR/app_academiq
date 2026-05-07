"use client";

import React, {useEffect, useRef, useState} from "react";
import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot,} from "@/components/ui/input-otp";
import {useRouter} from "next/navigation";
import {toast} from "sonner";
import CustomLoader from "@/components/custom-loader";
import {authClient} from "@/lib/auth/auth-client";
import {z} from "zod";
import {emailOTPSchema} from "@/lib/formSchemas";
import {Controller, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";

type formSchema = z.infer<typeof emailOTPSchema>

export function OTPForm({
                            email,
                            invitationId,
                            className,
                            ...props
                        }: React.ComponentProps<"div"> & { email: string, invitationId: string }) {
    const {push} = useRouter();
    const [timeToNextResend, setTimeToNextResend] = useState(30);
    const interval = useRef<ReturnType<typeof setInterval> | null>(null);

    const startOtpResendCountdown = (time = 30) => {

        setTimeToNextResend(time);

        if (interval.current) clearInterval(interval.current);
        interval.current = setInterval(() => {
            setTimeToNextResend((t) => {
                const newT = t - 1;

                if (newT <= 0) {
                    if (interval.current) clearInterval(interval.current);
                    return 0;
                }
                return newT;
            });
        }, 1000);
    };

    useEffect(() => {
        const id = setTimeout(() => startOtpResendCountdown(), 0);
        return () => {
            clearTimeout(id);
            if (interval.current) clearInterval(interval.current);
        };
    }, []);

    const {control, handleSubmit, formState} = useForm<formSchema>({
        resolver: zodResolver(emailOTPSchema),
        defaultValues: {
            otp: ""
        }
    })

    const {isSubmitting} = formState;

    const otp = useWatch({
        control,
        name: "otp",
    })
    const isOtpCompleted = otp?.length === 6;

    const onSubmit = async (data: formSchema) => {
        await authClient.emailOtp.verifyEmail({
            ...data,
            email
        }, {
            onError: (error) => {
                console.log(error)
                toast.error(error.error.message || "Verification Failed");
            },
            onSuccess: () => {
                toast.success("Email Verified")
                push(`/api/post-auth?invitationId=${invitationId}`)
            }
        })
    }

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <FieldGroup>
                    <div className="flex flex-col items-center gap-1 text-center">
                        <h1 className="text-2xl font-bold">Enter verification code</h1>
                        <p className="text-muted-foreground text-sm text-balance">
                            We sent a 6-digit code to your email.
                        </p>
                    </div>
                    <FieldSet>
                        <Controller
                            name="otp"
                            control={control}
                            render={({field, fieldState}) => (
                                <Field>
                                    <FieldLabel htmlFor="otp" className="sr-only">
                                        Verification code
                                    </FieldLabel>
                                    <InputOTP
                                        {...field}
                                        maxLength={6}
                                        id="otp"
                                        type="text"
                                        value={field.value}
                                        onChange={field.onChange}
                                        required
                                        aria-invalid={fieldState.invalid}
                                        aria-describedby={
                                            fieldState.invalid ? "email-sign-in-error" : undefined
                                        }
                                    >
                                        <InputOTPGroup
                                            className="gap-1 md:gap-2 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border">
                                            <InputOTPSlot index={0} className="otp-input"/>
                                            <InputOTPSlot index={1} className="otp-input"/>
                                        </InputOTPGroup>
                                        <InputOTPSeparator/>
                                        <InputOTPGroup
                                            className="gap-1 md:gap-2 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border">
                                            <InputOTPSlot index={2} className="otp-input"/>
                                            <InputOTPSlot index={3} className="otp-input"/>
                                        </InputOTPGroup>
                                        <InputOTPSeparator/>
                                        <InputOTPGroup
                                            className="gap-1 md:gap-2 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border">
                                            <InputOTPSlot index={4} className="otp-input"/>
                                            <InputOTPSlot index={5} className="otp-input"/>
                                        </InputOTPGroup>
                                    </InputOTP>
                                    {/*<Input type="hidden" name="otp" value={otp}/>*/}
                                    <FieldDescription className="text-center">
                                        Enter the 6-digit code sent to your email.
                                    </FieldDescription>
                                    {fieldState.invalid && (
                                        <FieldError
                                            id="otp-error"
                                            errors={[fieldState.error]}
                                            className="form-error"
                                        />
                                    )}
                                </Field>
                            )}
                        />
                    </FieldSet>
                    <Field>
                        <Button
                            type="submit"
                            className="cursor-pointer"
                            disabled={isSubmitting || !isOtpCompleted}
                        >
                            {isSubmitting ? (
                                <>
                                    <CustomLoader/>
                                    <p>Verifying...</p>
                                </>
                            ) : (
                                "Verify"
                            )}
                        </Button>
                    </Field>
                    <FieldDescription className="text-center">
                        Didn&apos;t receive the code?{" "}
                        <button
                            type="button"
                            className={
                                timeToNextResend > 0
                                    ? "cursor-not-allowed"
                                    : "underline cursor-pointer"
                            }
                            disabled={timeToNextResend > 0}
                            onClick={async () => {
                                startOtpResendCountdown(30);
                                const {data, error} = await authClient.emailOtp.sendVerificationOtp({
                                    email,
                                    type: 'email-verification'
                                })
                                if (data?.success) {
                                    toast.success('OTP sent!')
                                } else {
                                    toast.error(error?.message || 'Failed to send OTP')
                                }
                            }}
                        >
                            {timeToNextResend > 0 ? `${timeToNextResend}` : "Resend"}
                        </button>
                    </FieldDescription>
                </FieldGroup>
            </form>
        </div>
    );
}
