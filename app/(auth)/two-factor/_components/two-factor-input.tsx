"use client";

import React, {useState, useTransition} from "react";
import {useRouter} from "next/navigation";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {toast} from "sonner";
import {cn} from "@/lib/utils";
import {Field, FieldDescription, FieldGroup, FieldLabel,} from "@/components/ui/field";
import {InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot,} from "@/components/ui/input-otp";
import CustomLoader from "@/components/custom-loader";

export default function TwoFactorInput({
                                           className,
                                           ...props
                                       }: React.ComponentProps<"div">) {
    const [otp, setOtp] = useState("");
    const [isPending, startTransition] = useTransition();
    const {push} = useRouter();

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <form
                action={async (formData: FormData) => {
                    startTransition(async () => {
                        try {
                            // await verifyOTP(formData, email);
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
                    });
                }}
            >
                <FieldGroup>
                    <div className="flex flex-col items-center gap-1 text-center">
                        <h1 className="text-2xl font-bold">Enter authentication code</h1>
                        <p className="text-muted-foreground text-sm text-balance">
                            Open the authentication app on your phone.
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
                            Enter the 6-digit code on the app.
                        </FieldDescription>
                    </Field>
                    <Button type="submit" disabled={isPending} aria-busy={isPending}>
                        {isPending ? (
                            <>
                                <CustomLoader/>
                                <p>Verifying...</p>
                            </>
                        ) : (
                            "Verify"
                        )}
                    </Button>
                </FieldGroup>
            </form>
        </div>
    );
}
