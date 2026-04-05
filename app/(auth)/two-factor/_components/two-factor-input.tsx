"use client";

import React, {useState, useTransition} from "react";
import {useRouter} from "next/navigation";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {cn} from "@/lib/utils";
import {Field, FieldDescription, FieldGroup, FieldLabel,} from "@/components/ui/field";
import {InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot,} from "@/components/ui/input-otp";
import CustomLoader from "@/components/custom-loader";
import {verify2FA} from "@/lib/auth/actions";
import {toast} from "sonner";

export default function TwoFactorInput({
                                           className,
                                           ...props
                                       }: React.ComponentProps<"div">) {
    const [code, setCode] = useState("");
    const isCodeCompleted = code.length === 6;
    const [isPending, startTransition] = useTransition();
    const {push} = useRouter();

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <form
                action={async (formData: FormData) => {
                    startTransition(async () => {
                        try {
                            await verify2FA(formData);
                            toast.success("Welcome back to Academiq!");
                            push("/")
                        } catch (error: any) {
                            console.error(error)
                            toast.error("Verification Failed");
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
                        <FieldLabel htmlFor="code" className="sr-only">
                            Verification code
                        </FieldLabel>
                        <InputOTP
                            maxLength={6}
                            id="code"
                            value={code}
                            onChange={setCode}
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
                        <Input type="hidden" name="code" value={code}/>
                        <FieldDescription className="text-center">
                            Enter the 6-digit code on the app.
                        </FieldDescription>
                    </Field>
                    <Button type="submit" disabled={isPending || !isCodeCompleted} aria-busy={isPending}>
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
