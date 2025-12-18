"use client"

import React from "react";
import {notificationsSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Field, FieldDescription, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {Checkbox} from "@/components/ui/checkbox";
import {Button} from "@/components/ui/button";
import CustomLoader from "@/components/custom-loader";
import {Save} from "lucide-react";
import {Separator} from "@/components/ui/separator";
import {toast} from "sonner";

type formSchema = z.infer<typeof notificationsSchema>;

interface NotificationsFormProps {
    className?: string;
}

const NotificationsForm = ({className}: NotificationsFormProps) => {
    const defaultValues: formSchema = {
        emailNotifications: true,
        pushNotifications: true,
    };

    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(notificationsSchema),
        defaultValues,
    });

    const {isSubmitting} = form.formState;

    // Form Submission
    const onSubmit = async (data: formSchema) => {
        console.log("The data is:", data);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        toast.success("Notification Preferences Saved");
    };

    return (
        <div className={className}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FieldGroup>
                    <FieldSet>
                        <div className="space-y-2">
                            <Controller
                                name="emailNotifications"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field
                                        data-invalid={fieldState.invalid}
                                        orientation="horizontal"
                                        className="items-center"
                                    >
                                        <div className="space-y-1 flex-1">
                                            <FieldLabel>Email Notifications</FieldLabel>
                                            <FieldDescription>Receive notifications via email</FieldDescription>
                                        </div>
                                        <Checkbox
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                            className="h-5 w-5 shrink-0"
                                        />
                                    </Field>
                                )}
                            />
                        </div>

                        <Separator/>

                        <div className="space-y-2">
                            <Controller
                                name="pushNotifications"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field
                                        data-invalid={fieldState.invalid}
                                        orientation="horizontal"
                                        className="items-center"
                                    >
                                        <div className="space-y-1 flex-1">
                                            <FieldLabel>Push Notifications</FieldLabel>
                                            <FieldDescription>Receive push notifications</FieldDescription>
                                        </div>
                                        <Checkbox
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                            className="h-5 w-5 shrink-0"
                                        />
                                    </Field>
                                )}
                            />
                        </div>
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
                                <CustomLoader className="h-4 w-4"/>
                                &nbsp;Saving...
                            </>
                        ) : (
                            <>
                                <Save className="h-4 w-4"/> Save
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
};
export default NotificationsForm;
