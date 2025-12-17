"use client";

import React, {useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {addScheduleSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {departmentSubjects} from "@/constants/utils";

type FormSchema = z.infer<typeof addScheduleSchema>;

const classes = [
    {label: "6A", value: "6A"},
    {label: "6B", value: "6B"},
    {label: "6C", value: "6C"},
    {label: "6D", value: "6D"},
    {label: "7A", value: "7A"},
    {label: "7B", value: "7B"},
    {label: "7C", value: "7C"},
    {label: "7D", value: "7D"},
];

// Get all unique subjects from all departments plus common ones
const allSubjects = [
    ...new Set([
        ...departmentSubjects.flatMap(d => d.subjects),
        "Mathematics",
        "Science",
        "English"
    ])
].sort();

const daysOfWeek = [
    {name: "monday", label: "Monday"},
    {name: "tuesday", label: "Tuesday"},
    {name: "wednesday", label: "Wednesday"},
    {name: "thursday", label: "Thursday"},
    {name: "friday", label: "Friday"},
];

interface AddScheduleFormProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function AddScheduleForm({className, onCompleteChange}: AddScheduleFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isComplete, setIsComplete] = useState(false);

    const defaultValues: FormSchema = {
        class: "",
        startTime: "",
        endTime: "",
        monday: "",
        tuesday: "",
        wednesday: "",
        thursday: "",
        friday: "",
    };

    const form = useForm<FormSchema>({
        resolver: zodResolver(addScheduleSchema),
        defaultValues,
    });

    const onSubmit = (data: FormSchema) => {
        console.log("Schedule data:", data);
        setIsSubmitting(true);
        setTimeout(() => {
            setIsComplete(true);
            setIsSubmitting(false);
            onCompleteChange?.(true);
        }, 1000);
    };

    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        form.reset(defaultValues);
    };

    return (
        <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
            {!isComplete ? (
                <>
                    <AnimatePresence mode="wait">
                        <MotionDiv
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            transition={{duration: 0.3}}
                        >
                            <form
                                onSubmit={form.handleSubmit(onSubmit)}
                                className="space-y-6"
                            >
                                <FieldGroup>
                                    <FieldSet className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        {/* Class Selection */}
                                        <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                                            <Controller
                                                name="class"
                                                control={form.control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Class</FieldLabel>
                                                        <Select
                                                            value={field.value}
                                                            onValueChange={field.onChange}
                                                        >
                                                            <SelectTrigger
                                                                className="w-full"
                                                                aria-invalid={fieldState.invalid}
                                                            >
                                                                <SelectValue placeholder="Select class"/>
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {classes.map((cls) => (
                                                                    <SelectItem key={cls.value}
                                                                                value={cls.value}>
                                                                        {cls.label}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="class-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                )}
                                            />
                                        </div>

                                        {/* Time Selection */}
                                        <div className="space-y-2">
                                            <Controller
                                                name="startTime"
                                                control={form.control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Start Time</FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="startTime"
                                                            type="time"
                                                            placeholder="HH:MM"
                                                            aria-invalid={fieldState.invalid}
                                                            aria-describedby={
                                                                fieldState.invalid ? "startTime-error" : undefined
                                                            }
                                                            className="w-full"
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="startTime-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                )}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Controller
                                                name="endTime"
                                                control={form.control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>End Time</FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="endTime"
                                                            type="time"
                                                            placeholder="HH:MM"
                                                            aria-invalid={fieldState.invalid}
                                                            aria-describedby={
                                                                fieldState.invalid ? "endTime-error" : undefined
                                                            }
                                                            className="w-full"
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="endTime-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                )}
                                            />
                                        </div>
                                    </FieldSet>

                                    {/* Days and Subjects */}
                                    <FieldSet className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        {daysOfWeek.map((day) => (
                                            <div key={day.name} className="space-y-2">
                                                <Controller
                                                    name={day.name as keyof FormSchema}
                                                    control={form.control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>{day.label}</FieldLabel>
                                                            <Select
                                                                value={field.value as string}
                                                                onValueChange={field.onChange}
                                                            >
                                                                <SelectTrigger
                                                                    className="w-full"
                                                                    aria-invalid={fieldState.invalid}
                                                                >
                                                                    <SelectValue placeholder={`Select subject`}/>
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {allSubjects.map((subject) => (
                                                                        <SelectItem key={subject}
                                                                                    value={subject}>
                                                                            {subject}
                                                                        </SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    id={`${day.name}-error`}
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

                                <div className="flex justify-end gap-3 pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="cursor-pointer"
                                        onClick={() => form.reset(defaultValues)}
                                    >
                                        Reset
                                    </Button>
                                    <Button
                                        className="cursor-pointer"
                                        type="submit"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <CustomLoader/>&nbsp;Submitting...
                                            </>
                                        ) : (
                                            "Add Schedule"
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
                    <h2 className="text-2xl font-bold mb-2">Schedule Added!</h2>
                    <p className="text-muted-foreground mb-6">
                        The schedule has been successfully added to the timetable.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Add Another Schedule
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}
