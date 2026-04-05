"use client"

import {useEffect, useMemo, useState, useTransition} from 'react'
import {Button} from "@/components/ui/button";
import {Field, FieldDescription, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {usePathname, useRouter} from "next/navigation";
import {verify2FA, verifyCodes} from "@/lib/auth/actions";
import {toast} from "sonner";
import {InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot} from "@/components/ui/input-otp";
import {AlertCircle} from "lucide-react";
import Link from "next/link";

const TwoFactorForm = () => {
    const [code, setCode] = useState("");
    const [backupCode, setBackupCode] = useState("")
    const isCodeCompleted = code.length === 6;
    const [isPending, startTransition] = useTransition();
    const {push} = useRouter();
    const pathname = usePathname();
    const initialActive = useMemo(
        () => !!pathname?.includes("/backups"),
        [pathname]
    );
    const [isActive, setIsActive] = useState(initialActive); // controls panel slide
    // Prevent initial flicker when landing on sign-up by disabling animations on first paint
    const [isInitializing, setIsInitializing] = useState(true);

    useEffect(() => {
        // Allow animations after first render
        const id = requestAnimationFrame(() => setIsInitializing(false));
        return () => cancelAnimationFrame(id);
    }, []);

    return (
        <div className="auth-form">
            <div
                id="auth-container"
                className={`auth-container ${isActive ? "active" : ""} ${
                    isInitializing && initialActive ? "no-anim" : ""
                }`}
            >
                <div className="form-container sign-in">
                    <form
                        className="the-form"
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
                        <FieldGroup className="w-full">
                            <FieldSet className="w-full">
                                <div className="flex flex-col items-center text-center mb-7">
                                    <h1 className="text-3xl! font-bold">Authentication code</h1>
                                    <p className="text-muted-foreground text-sm text-balance">
                                        Open the authentication app on your phone.
                                    </p>
                                </div>
                                <Field className="space-y-4">
                                    <FieldLabel htmlFor="code" className="sr-only">
                                        Verification code
                                    </FieldLabel>
                                    <div className="flex flex-col gap-5 items-center">
                                        <InputOTP
                                            maxLength={6}
                                            id="code"
                                            value={code}
                                            onChange={setCode}
                                            required
                                        >
                                            <InputOTPGroup
                                                className="gap-1 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border">
                                                <InputOTPSlot index={0} className="otp-input"/>
                                                <InputOTPSlot index={1} className="otp-input"/>
                                            </InputOTPGroup>
                                            <InputOTPSeparator/>
                                            <InputOTPGroup
                                                className="gap-1 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border">
                                                <InputOTPSlot index={2} className="otp-input"/>
                                                <InputOTPSlot index={3} className="otp-input"/>
                                            </InputOTPGroup>
                                            <InputOTPSeparator/>
                                            <InputOTPGroup
                                                className="gap-1 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border">
                                                <InputOTPSlot index={4} className="otp-input"/>
                                                <InputOTPSlot index={5} className="otp-input"/>
                                            </InputOTPGroup>
                                        </InputOTP>
                                        <Input type="hidden" name="code" value={code}/>
                                        <FieldDescription className="text-center">
                                            Enter the 6-digit code on the app.
                                        </FieldDescription>
                                    </div>
                                </Field>
                                <Button className="auth-btn w-full! mt-3!" type="submit"
                                        disabled={isPending || !isCodeCompleted}
                                        aria-busy={isPending}>
                                    {isPending ? (
                                        <>
                                            <CustomLoader/>
                                            <p>Verifying...</p>
                                        </>
                                    ) : (
                                        "Verify"
                                    )}
                                </Button>
                            </FieldSet>
                        </FieldGroup>

                        <Field>
                            <p
                                className="mt-4 text-xs text-center md:hidden dark:text-white/70"
                                aria-live="polite"
                            >
                                No Authenticator App?{" "}
                                <Link
                                    // type="button"
                                    href="/backups"
                                    onClick={() => setIsActive(true)}
                                    className="text-[#512da8] font-semibold underline-offset-2 hover:underline focus:underline dark:text-white"
                                    aria-controls="auth-container"
                                    aria-pressed={isActive}
                                >
                                    Backup Codes
                                </Link>
                            </p>
                        </Field>
                    </form>
                </div>

                <div className="form-container sign-up">
                    <form
                        className="the-form"
                        action={async (formData: FormData) => {
                            startTransition(async () => {
                                try {
                                    await verifyCodes(formData);
                                    toast.success("Welcome back to Academiq!");
                                    push("/")
                                } catch (error: any) {
                                    console.error(error)
                                    toast.error("Verification Failed");
                                }
                            });
                        }}
                    >
                        <FieldGroup className="w-full">
                            <FieldSet className="w-full">
                                <div className="flex flex-col items-center text-center mb-7">
                                    <h1 className="text-3xl! font-bold">Enter backup code</h1>
                                    <p className="text-muted-foreground text-sm text-balance">
                                        Enter the one of the backup code.
                                    </p>
                                </div>
                                <div className="flex flex-col gap-5">
                                    <Field className="input-group w-full">
                                        <FieldLabel htmlFor="backup_code"
                                                    className="form-label max-w-[85px] font-normal">
                                            Backup code
                                        </FieldLabel>
                                        <Input
                                            type="text"
                                            name="backup_code"
                                            onChange={(e) => setBackupCode(e.target.value)}
                                            className="form-input"
                                            placeholder=" "
                                        />
                                    </Field>
                                    <Button className="auth-btn w-full!" type="submit"
                                            disabled={isPending || backupCode.trim() === ""}
                                            aria-busy={isPending}>
                                        {isPending ? (
                                            <>
                                                <CustomLoader/>
                                                <p>Verifying...</p>
                                            </>
                                        ) : (
                                            "Verify"
                                        )}
                                    </Button>
                                    <FieldDescription className="flex gap-2 justify-center">
                                        <AlertCircle size={20}/>Backup code can only be used once
                                    </FieldDescription>
                                </div>
                            </FieldSet>
                        </FieldGroup>

                        <Field>
                            <p
                                className="mt-4 text-xs text-center md:hidden dark:text-white/70"
                                aria-live="polite"
                            >
                                Have Authenticator App?{" "}
                                <Link
                                    // type="button"
                                    href="/two-factor"
                                    onClick={() => setIsActive(true)}
                                    className="text-[#512da8] font-semibold underline-offset-2 hover:underline focus:underline dark:text-white"
                                    aria-controls="auth-container"
                                    aria-pressed={isActive}
                                >
                                    Authenticator app
                                </Link>
                            </p>
                        </Field>
                    </form>
                </div>

                <div className="toggle-container">
                    <div className="toggle">
                        <div className="toggle-panel toggle-left">
                            <h1>Use Authenticator app</h1>
                            <p className="text-sm mx-5 tracking-[0.3px]">
                                Enter the code from the authenticator app.
                            </p>
                            <Button
                                type="button"
                                id="login"
                                aria-pressed={!isActive}
                                onClick={() => setIsActive(false)}
                                className="hidden-btn auth-btn bg-transparent border-background"
                            >
                                Authenticator App
                            </Button>
                        </div>
                        <div className="toggle-panel toggle-right">
                            <h1>No Authenticator app?</h1>
                            <p className="text-sm mx-5 tracking-[0.3px]">
                                Click the button below to use backup
                                codes
                            </p>
                            <Button
                                type="button"
                                id="register"
                                aria-pressed={isActive}
                                onClick={() => setIsActive(true)}
                                className="hidden-btn auth-btn bg-transparent border-background"
                            >
                                Backup Codes
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default TwoFactorForm
