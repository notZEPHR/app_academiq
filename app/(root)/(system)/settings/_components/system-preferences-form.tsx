"use client"

import React from 'react'
import {systemPreferenceSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Field, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Button} from "@/components/ui/button";
import CustomLoader from "@/components/custom-loader";
import {Save} from "lucide-react";
import {toast} from "sonner";

type formSchema = z.infer<typeof systemPreferenceSchema>

const languages = [
    {name: "English", value: "English"},
    {name: "Spanish", value: "Spanish"},
    {name: "French", value: "French"},
];

const timezones = [
    {name: "UTC-5 (EST)", value: "UTC-5 (EST)"},
    {name: "UTC-8 (PST)", value: "UTC-8 (PST)"},
    {name: "UTC-0 (GMT)", value: "UTC-0 (GMT)"},
];

interface SystemPreferenceFormProps {
    className?: string;
}


const SystemPreferencesForm = ({className}: SystemPreferenceFormProps) => {

    const defaultValues: formSchema = {
        language: "English",
        timezone: "UTC-5 (EST)",
    };

    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(systemPreferenceSchema),
        defaultValues,
    });

    const {isSubmitting} = form.formState;

    // Form Submission
    const onSubmit = async (data: formSchema) => {
        console.log("The data is:", data);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        toast.success("System Preferences Saved");
    };

    return (
        <div className={className}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FieldGroup>
                    <FieldSet>
                        <div className="space-y-2">
                            <Controller
                                name="language"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Language</FieldLabel>
                                        <Select
                                            name={field.name}
                                            value={field.value ?? undefined}
                                            onValueChange={field.onChange}
                                        >
                                            <SelectTrigger id="language-trigger" className="w-full">
                                                <SelectValue placeholder="Select language..."
                                                             defaultValue={field.value}/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {languages.map((lang) => (
                                                    <SelectItem key={lang.value} value={lang.value}>
                                                        {lang.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                )}
                            />
                        </div>
                        <div className="space-y-2">
                            <Controller
                                name="timezone"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Timezone</FieldLabel>
                                        <Select
                                            name={field.name}
                                            value={field.value ?? undefined}
                                            onValueChange={field.onChange}
                                        >
                                            <SelectTrigger id="timezone-trigger" className="w-full">
                                                <SelectValue placeholder="Select timezone..."
                                                             defaultValue={field.value}/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {timezones.map((tz) => (
                                                    <SelectItem key={tz.value} value={tz.value}>
                                                        {tz.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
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
    )
}
export default SystemPreferencesForm
