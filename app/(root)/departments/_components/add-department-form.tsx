"use client";

import React, {useState} from "react";
import {z} from "zod";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";

import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldSet,
} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";

const departmentSchema = z.object({
    name: z.string().min(2, "Department name must be at least 2 characters"),
    head: z.string().min(2, "Head of department must be at least 2 characters"),
});

type DepartmentFormValues = z.infer<typeof departmentSchema>;

interface AddDepartmentFormProps {
    className?: string;
    initialData?: Partial<DepartmentFormValues>;
    submitLabel?: string;
}

const defaultValues: DepartmentFormValues = {
    name: "",
    head: "",
};

export default function AddDepartmentForm({
                                               className,
                                               initialData,
                                               submitLabel = "Submit",
                                           }: AddDepartmentFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isComplete, setIsComplete] = useState(false);

    const form = useForm<DepartmentFormValues>({
        resolver: zodResolver(departmentSchema),
        defaultValues: {...defaultValues, ...initialData},
    });

    const handleSubmit = (data: DepartmentFormValues) => {
        // In a real app this is where you'd call your API/mutation
        console.log("Department form submitted:", data);
        setIsSubmitting(true);
        setTimeout(() => {
            setIsComplete(true);
            setIsSubmitting(false);
        }, 1000);
    };

    const resetAll = () => {
        setIsComplete(false);
        form.reset({...defaultValues, ...initialData});
    };

    if (isComplete) {
        return (
            <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40 text-center", className)}>
                <div className="mb-4 text-lg font-semibold">Department saved!</div>
                <p className="text-sm text-muted-foreground mb-4">
                    Your department details have been recorded. You can close this dialog or add another one.
                </p>
                <Button onClick={resetAll}>Add Another</Button>
            </div>
        );
    }

    return (
        <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <FieldGroup>
                    <FieldSet>
                        <div className="space-y-2">
                            <Field data-invalid={!!form.formState.errors.name}>
                                <FieldLabel>Department Name</FieldLabel>
                                <Input
                                    id="department-name"
                                    placeholder="e.g. Science"
                                    aria-invalid={!!form.formState.errors.name}
                                    aria-describedby={
                                        form.formState.errors.name ? "department-name-error" : undefined
                                    }
                                    {...form.register("name")}
                                />
                                {form.formState.errors.name && (
                                    <FieldError
                                        id="department-name-error"
                                        errors={[form.formState.errors.name]}
                                        className="form-error"
                                    />
                                )}
                            </Field>
                        </div>

                        <div className="space-y-2">
                            <Field data-invalid={!!form.formState.errors.head}>
                                <FieldLabel>Head of Department</FieldLabel>
                                <Input
                                    id="department-head"
                                    placeholder="e.g. Mr. Alex Johnson"
                                    aria-invalid={!!form.formState.errors.head}
                                    aria-describedby={
                                        form.formState.errors.head ? "department-head-error" : undefined
                                    }
                                    {...form.register("head")}
                                />
                                {form.formState.errors.head && (
                                    <FieldError
                                        id="department-head-error"
                                        errors={[form.formState.errors.head]}
                                        className="form-error"
                                    />
                                )}
                            </Field>
                        </div>
                    </FieldSet>
                </FieldGroup>

                <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? (
                            <>
                                <CustomLoader/>&nbsp;Saving...
                            </>
                        ) : (
                            submitLabel
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}


