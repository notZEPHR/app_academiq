"use client";

import React, {useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {addClassSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {departments} from "@/constants/utils";


type formSchema = z.infer<typeof addClassSchema>

type AddClassFields = keyof formSchema;

type InputType = "text";

const inputFields: {
    name: AddClassFields,
    label: string,
    type: InputType,
    placeholder: string,
}[] = [
    {name: "name", label: "Class Name", type: "text", placeholder: "Enter class name"},
    {name: "department", label: "Department", type: "text", placeholder: "Select department"},
    {name: "teacher", label: "Class Teacher", type: "text", placeholder: "Select teacher"},
    {name: "students", label: "Number of Students", type: "text", placeholder: "Enter number of students"},
];

interface ClassFormProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function AddClassForm({className, onCompleteChange}: ClassFormProps) {

    const [isComplete, setIsComplete] = useState(false);

    const defaultValues: formSchema = {
        name: "",
        teacher: "",
        department: "",
        students: "0"
    };

    // Setup form with the current step schema
    const form = useForm<formSchema>({
        resolver: zodResolver(addClassSchema),
        defaultValues,
    });

    const {isSubmitting} = form.formState;

    // Form Submission
    const onSubmit = () => {
        setTimeout(() => {
            setIsComplete(true);
            onCompleteChange?.(true);
        }, 1000);
    };

    // Reset all steps and form data
    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        form.reset({});
    }

    return (
        <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
            {!isComplete ? (
                <>
                    {/* Form */}
                    <AnimatePresence mode="wait">
                        <MotionDiv
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            transition={{duration: 0.3}}
                        >
                            <form
                                onSubmit={form.handleSubmit(onSubmit)}
                                className="space-y-4"
                            >
                                <FieldGroup>
                                    <FieldSet>
                                        {inputFields.map((i) => (
                                            <div key={i.name} className="space-y-2">
                                                <Controller
                                                    name={i.name as any}
                                                    control={form.control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>{i.label}</FieldLabel>
                                                            {i.name === "department" ? (
                                                                <Select
                                                                    name={field.name}
                                                                    value={field.value ?? undefined}
                                                                    onValueChange={(value) => {
                                                                        field.onChange(value);
                                                                    }}
                                                                >
                                                                    <SelectTrigger
                                                                        id={`${i.name}-trigger`}
                                                                        aria-invalid={fieldState.invalid}
                                                                    >
                                                                        <SelectValue placeholder={i.placeholder}/>
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {departments.map((d, index) => (
                                                                            <SelectItem key={index}
                                                                                        value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                            ) : (
                                                                <Input
                                                                    {...field}
                                                                    id={i.name}
                                                                    type={i.type}
                                                                    placeholder={i.placeholder}
                                                                    aria-invalid={fieldState.invalid}
                                                                    aria-describedby={
                                                                        fieldState.invalid ? `${i.name}-error` : undefined
                                                                    }
                                                                />
                                                            )}
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id={`${i.name}-error`}
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    )}
                                                />
                                            </div>
                                        ))}
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex justify-between pt-4">
                                    <Button className="cursor-pointer" type="submit" disabled={isSubmitting}>
                                        {isSubmitting ? (
                                            <>
                                                <CustomLoader/>&nbsp;Submitting...
                                            </>
                                        ) : (
                                            "Submit"
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </MotionDiv>
                    </AnimatePresence>
                </>
            ) : (
                <MotionDiv
                    initial={{opacity: 0, scale: 0.9}}
                    animate={{opacity: 1, scale: 1}}
                    transition={{duration: 0.5}}
                    className="text-center py-10"
                >
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                        <CheckCircle2 className="h-8 w-8 text-primary"/>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Class Added!</h2>
                    <p className="text-muted-foreground mb-6">
                        Class has been added successfully.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Create Another
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}
