import React from 'react'
import {twoFactorAuthSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {Ban, CircleCheckBig} from "lucide-react";
import CustomLoader from "@/components/custom-loader";
import {toast} from "sonner";

type formSchema = z.infer<typeof twoFactorAuthSchema>

interface TwoFactorFormProps {
    isEnabled: boolean;
    onToggle: (value: boolean) => void;
}

const TwoFactorForm = ({isEnabled, onToggle}: TwoFactorFormProps) => {

    const defaultValues: formSchema = {
        password: "",
    };

    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(twoFactorAuthSchema),
        defaultValues,
    });

    const {isSubmitting} = form.formState;

    // Form Submission
    const onSubmit = async (data: formSchema) => {
        console.log("The data is:", data);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        onToggle(!isEnabled);
        toast.success(
            isEnabled ? "2FA is disabled" : "2FA is enabled",
        );
        form.reset({password: ""});
    };

    return (
        <div>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FieldGroup>
                    <FieldSet>
                        <Controller
                            name="password"
                            control={form.control}
                            render={({field, fieldState}) => (
                                <Field>
                                    <FieldLabel>{isEnabled ? "Confirm password to disable 2FA" : "Confirm password to enable 2FA"}</FieldLabel>
                                    <Input
                                        {...field}
                                        id="password"
                                        type="password"
                                        aria-invalid={fieldState.invalid}
                                        aria-describedby={
                                            fieldState.invalid ? "password-error" : undefined
                                        }
                                    />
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
                        className="cursor-pointer"
                        type="submit"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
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
