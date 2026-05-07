import {useState} from 'react'
import {twoFactorAuthSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {Ban, CircleCheckBig, Eye, EyeOff} from "lucide-react";
import CustomLoader from "@/components/custom-loader";
import {toast} from "sonner";
import {QRCodeVerify} from "./qr-code-verify";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {disable2FA, enable2FA} from "@/lib/actions/user-actions";
import {useNetwork} from "@/components/providers/network-provider";


type formSchema = z.infer<typeof twoFactorAuthSchema>
type TwoFactorData = {
    totpURI: string;
    backupCodes: string[]
}

interface TwoFactorFormProps {
    isEnabled: boolean;
    orgId?: string;
}

const TwoFactorForm = ({isEnabled, orgId}: TwoFactorFormProps) => {
    const [twoFactorData, setTwoFactorData] = useState<TwoFactorData | null>(null)
    const [showPassword, setShowPassword] = useState(false);
    const {isOnline} = useNetwork();

    const defaultValues: formSchema = {
        password: "",
    };

    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(twoFactorAuthSchema),
        defaultValues,
    });

    // Form Submission
    const queryClient = useQueryClient();
    const {mutate: enableTwoFactor, isPending: enablingTwoFactor} = useMutation({
        mutationFn: (data: formSchema) => enable2FA({data}),
        mutationKey: ["user-2fa-enable", orgId],
        onSuccess: (data) => {
            toast.success("Two Factor Authentication enabled")
            setTwoFactorData(data)
            form.reset({password: ""})
            queryClient.invalidateQueries({
                queryKey: ["user", orgId]
            })
        },
        onError: (error) => {
            toast.error(error.message || "Failed to enable 2FA");
        }
    })
    const handleEnable2FA = (data: formSchema) => {
        enableTwoFactor(data)
    };

    const {mutate: disableTwoFactor, isPending: disablingTwoFactor} = useMutation({
        mutationFn: (data: formSchema) => disable2FA({data}),
        mutationKey: ["user-2fa-disable", orgId],
        onSuccess: () => {
            toast.success("Two Factor Authentication disabled")
            form.reset({password: ""})
            queryClient.invalidateQueries({
                queryKey: ["user", orgId]
            })
        },
        onError: (error) => {
            toast.error(error.message || "Failed to disable 2FA");
        }
    })


    const handleDisable2FA = (data: formSchema) => {
        disableTwoFactor(data)
    };

    if (twoFactorData !== null) {
        return (
            <QRCodeVerify
                {...twoFactorData}
                onDone={() => {
                    setTwoFactorData(null)
                }}
            />
        )
    }

    return (
        <div>
            <form onSubmit={form.handleSubmit(isEnabled ? handleDisable2FA : handleEnable2FA)} className="space-y-4">
                <FieldGroup>
                    <FieldSet>
                        <Controller
                            name="password"
                            control={form.control}
                            render={({field, fieldState}) => (
                                <Field>
                                    <FieldLabel>{isEnabled ? "Confirm password to disable 2FA" : "Confirm password to enable 2FA"}</FieldLabel>
                                    <div className="relative">
                                        <Input
                                            {...field}
                                            id="password"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Enter your password"
                                            aria-invalid={fieldState.invalid}
                                            aria-describedby={
                                                fieldState.invalid ? "password-error" : undefined
                                            }
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((v) => !v)}
                                            className="absolute inset-y-0 z-1 right-3 flex items-center text-muted-foreground hover:text-primary cursor-pointer"
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                            title={showPassword ? "Hide password" : "Show password"}
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4"/>
                                            ) : (
                                                <Eye className="h-4 w-4"/>
                                            )}
                                        </button>
                                    </div>
                                    {fieldState.invalid && (
                                        <FieldError
                                            id="password-error"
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
                        variant={isEnabled ? "destructive" : "default"}
                        className="cursor-pointer"
                        type="submit"
                        disabled={enablingTwoFactor || disablingTwoFactor || !isOnline}
                    >
                        {!isOnline ? (
                            <p className="text-xs text-yellow-600 font-medium">
                                You must be online to perform this action
                            </p>
                        ) : disablingTwoFactor ? (
                            isEnabled ? (
                                <>
                                    <Ban className="animate-spin h-4 w-4"/>
                                    &nbsp;Disabling...
                                </>
                            ) : (
                                <>
                                    <CustomLoader className="h-4 w-4"/>
                                    &nbsp;Enabling...
                                </>
                            )
                        ) : (
                            isEnabled ? (
                                <>
                                    <Ban className="h-4 w-4"/> Disable 2FA
                                </>
                            ) : (
                                <>
                                    <CircleCheckBig className="h-4 w-4"/> Enable 2FA
                                </>
                            )

                        )}
                    </Button>
                </div>
            </form>
        </div>
    )
}
export default TwoFactorForm


