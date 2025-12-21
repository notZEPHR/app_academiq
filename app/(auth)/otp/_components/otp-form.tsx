"use client";

import React, {useEffect, useRef, useState, useTransition} from "react";
import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Field, FieldDescription, FieldGroup, FieldLabel,} from "@/components/ui/field";
import {InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot,} from "@/components/ui/input-otp";
import {useRouter} from "next/navigation";
import {Input} from "@/components/ui/input";
import {toast} from "sonner";
import CustomLoader from "@/components/custom-loader";
import {authClient} from "@/lib/auth/auth-client";
import {verifyOTP} from "@/lib/auth/actions";


export function OTPForm({
                            email,
                            className,
                            ...props
                        }: React.ComponentProps<"div"> & { email: string }) {
    const [otp, setOtp] = useState("");
    const [isPending, startTransition] = useTransition();
    const isOtpCompleted = otp.length === 6;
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

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <form
                action={async (formData: FormData) => {
                    startTransition(async () => {
                        try {
                            await verifyOTP(formData, email);
                            toast.success("Email Verified");
                            setTimeout(() => {
                                push("/");
                            }, 500);
                        } catch (error: any) {
                            if (error.message === "Invalid OTP") {
                                toast.error(error.message);
                            } else {
                                toast.error("Verification Failed");
                            }
                        }
                    })
                }}
            >
                <FieldGroup>
                    <div className="flex flex-col items-center gap-1 text-center">
                        <h1 className="text-2xl font-bold">Enter verification code</h1>
                        <p className="text-muted-foreground text-sm text-balance">
                            We sent a 6-digit code to your email.
                        </p>
                    </div>
                    <Field>
                        <FieldLabel htmlFor="otp" className="sr-only">
                            Verification code
                        </FieldLabel>
                        <InputOTP
                            maxLength={6}
                            id="otp"
                            value={otp}
                            onChange={setOtp}
                            required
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
                        <Input type="hidden" name="otp" value={otp}/>
                        <FieldDescription className="text-center">
                            Enter the 6-digit code sent to your email.
                        </FieldDescription>
                    </Field>
                    <Button
                        type="submit"
                        className="cursor-pointer"
                        disabled={isPending || !isOtpCompleted}
                    >
                        {isPending ? (
                            <>
                                <CustomLoader/>
                                <p>Verifying...</p>
                            </>
                        ) : (
                            "Verify"
                        )}
                    </Button>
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
