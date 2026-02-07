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
import {addSubjectSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {Class, Department, Teacher} from "@/types/utils";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {toast} from "sonner";
import {addSubject} from "@/lib/actions/user-actions";

type FormSchema = z.infer<typeof addSubjectSchema>;

interface AddSubjectFormProps {
    className?: string;
    departments?: Department[];
    allClasses?: Class[];
    teachers?: Teacher[];
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function AddSubjectForm({
                                           className,
                                           onCompleteChange,
                                           allClasses,
                                           teachers,
                                           departments
                                       }: AddSubjectFormProps) {
    const [isComplete, setIsComplete] = useState(false);
    const queryClient = useQueryClient();

    const form = useForm<FormSchema>({
        resolver: zodResolver(addSubjectSchema),
        defaultValues: {
            name: "",
            departmentId: "",
            classes: [],
            teachers: [],
        },
    });

    const {mutate, isPending} = useMutation({
        mutationFn: addSubject,
        onSuccess: () => {
            setIsComplete(true);
            onCompleteChange?.(true);
            queryClient.invalidateQueries({queryKey: ['subjects']});
        },
        onError: (error: any) => {
            toast.error(error.message || "An unexpected error occurred");
        }

    })

    const onSubmit = async (values: FormSchema) => {
        mutate(values)
    };

    const classOptions = allClasses?.map((c: Class) => ({label: c.name, value: c.id})) || [];
    const teacherOptions = teachers?.map((t: Teacher) => ({label: t.name, value: t.id})) || [];

    return (
        <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
            {!isComplete ? (
                <AnimatePresence mode="wait">
                    <MotionDiv
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        transition={{duration: 0.3}}
                    >
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FieldGroup>
                                <FieldSet>
                                    <div className="space-y-4">
                                        {/* Subject Name */}
                                        <Controller
                                            name="name"
                                            control={form.control}
                                            render={({field, fieldState}) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel>Subject Name</FieldLabel>
                                                    <Input
                                                        {...field}
                                                        placeholder="Enter subject name"
                                                        aria-invalid={fieldState.invalid}
                                                    />
                                                    {fieldState.invalid && (
                                                        <FieldError errors={[fieldState.error]}/>
                                                    )}
                                                </Field>
                                            )}
                                        />

                                        {/* Department */}
                                        <Controller
                                            name="departmentId"
                                            control={form.control}
                                            render={({field, fieldState}) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel>Department</FieldLabel>
                                                    <Select
                                                        onValueChange={field.onChange}
                                                        defaultValue={field.value}
                                                    >
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select department"/>
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {departments?.map((dept: Pick<Department, "id" | "name">) => (
                                                                <SelectItem key={dept.id} value={dept.id}>
                                                                    {dept.name}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    {fieldState.invalid && (
                                                        <FieldError errors={[fieldState.error]}/>
                                                    )}
                                                </Field>
                                            )}
                                        />

                                        {/* Classes */}
                                        <Controller
                                            name="classes"
                                            control={form.control}
                                            render={({field, fieldState}) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel>Classes</FieldLabel>
                                                    <MultiSelector
                                                        value={field.value ?? []}
                                                        options={classOptions}
                                                        onChange={field.onChange}
                                                    />
                                                    {fieldState.invalid && (
                                                        <FieldError errors={[fieldState.error]}/>
                                                    )}
                                                </Field>
                                            )}
                                        />

                                        {/* Teachers */}
                                        <Controller
                                            name="teachers"
                                            control={form.control}
                                            render={({field, fieldState}) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel>Teachers</FieldLabel>
                                                    <MultiSelector
                                                        value={field.value ?? []}
                                                        options={teacherOptions}
                                                        onChange={field.onChange}
                                                    />
                                                    {fieldState.invalid && (
                                                        <FieldError errors={[fieldState.error]}/>
                                                    )}
                                                </Field>
                                            )}
                                        />
                                    </div>
                                </FieldSet>
                            </FieldGroup>

                            <div className="flex justify-end gap-3 pt-4">
                                <Button className="cursor-pointer" type="submit" disabled={isPending}>
                                    {isPending ? (
                                        <>
                                            <CustomLoader/>&nbsp;Updating...
                                        </>
                                    ) : (
                                        "Update Subject"
                                    )}
                                </Button>
                            </div>
                        </form>
                    </MotionDiv>
                </AnimatePresence>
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
                    <h2 className="text-2xl font-bold mb-2">Subject Updated!</h2>
                    <p className="text-muted-foreground">
                        The subject has been successfully updated.
                    </p>
                </MotionDiv>
            )}
        </div>
    );
}
