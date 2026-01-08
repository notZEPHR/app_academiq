"use client";

import React, {useState} from "react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {TwoFactorSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Button} from "@/components/ui/button";
import CustomLoader from "@/components/custom-loader";
import QRCode from "react-qr-code"
import {authClient} from "@/lib/auth/auth-client";
import {toast} from "sonner";
import {useRouter} from "next/navigation";
import ButtonCopy from "@/components/ui/copy-button";

type formSchema = z.infer<typeof TwoFactorSchema>

interface QRCodeProps {
    totpURI: string;
    backupCodes: string[];
    onDone: () => void;
}

export function QRCodeVerify({
                                 totpURI,
                                 backupCodes,
                                 onDone
                             }: QRCodeProps) {
    const router = useRouter();
    const [successfullyEnabled, setSuccessfullyEnabled] = useState(false)
    const defaultValues: formSchema = {
        token: "",
    };

    const form = useForm<formSchema>({
        resolver: zodResolver(TwoFactorSchema),
        defaultValues,
    });

    const {isSubmitting} = form.formState;

    const handleQrCode = async (data: formSchema) => {
        await authClient.twoFactor.verifyTotp({
            code: data.token,
        }, {
            onError: (error) => {
                toast.error(error.error.message || "Failed to verify code")
            },
            onSuccess: () => {
                setSuccessfullyEnabled(true)
                router.refresh()
            }
        })
    };

    const handleCopy = async () => {
        await navigator.clipboard.writeText(backupCodes.join("\n"));
    }

    if (successfullyEnabled) {
        return (
            <>
                <p className="text-sm text-muted-foreground mb-2">
                    Save these backup codes in a safe place. You can use them to access your acount.
                </p>
                <div className="grid grid-cols-2 gap-2 mb-4">
                    {backupCodes.map((code, index) => (
                        <div key={index} className="font-mono text-sm select-none">
                            {code}
                        </div>
                    ))}
                </div>
                <div className="flex gap-4">
                    <Button
                        variant="outline"
                        onClick={onDone}
                        className="cursor-pointer"
                    >
                        Done
                    </Button>
                    <ButtonCopy onCopy={handleCopy}/>
                </div>
            </>
        )
    }

    return (
        <div className="space-y-4">
            <p className="text-muted-foreground">
                Scan this QR Code with your authenticator app and enter the code below
            </p>

            <form onSubmit={form.handleSubmit(handleQrCode)}>
                <FieldGroup>
                    <FieldSet>
                        <Controller
                            name="token"
                            control={form.control}
                            render={({field, fieldState}) => (
                                <Field>
                                    <FieldLabel>Code</FieldLabel>
                                    <Input
                                        {...field}
                                        id="token"
                                        type="token"
                                        aria-invalid={fieldState.invalid}
                                        aria-describedby={
                                            fieldState.invalid ? "token-error" : undefined
                                        }
                                    />
                                    {fieldState.invalid && (
                                        <FieldError
                                            id="token-error"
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
                                <CustomLoader/>
                                <span>Submitting...</span>
                            </>
                        ) : (
                            "Submit Code"
                        )}
                    </Button>
                </div>
            </form>

            {/*Render QR Code*/}
            <div className="p-4 bg-white w-fit">
                <QRCode size={256} value={totpURI}/>
            </div>
        </div>
    );
}
