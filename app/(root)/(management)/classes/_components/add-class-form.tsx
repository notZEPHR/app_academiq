"use client";

import {useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {addClassSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {getDepartmentTeachers} from "@/lib/actions/db-queries";
import {addClass} from "@/lib/actions/user-actions";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";


type formSchema = z.infer<typeof addClassSchema>

interface ClassFormProps {
    departmentId?: string;
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function AddClassForm({departmentId, className, onCompleteChange}: ClassFormProps) {
    const {activeOrganization} = useOrganization()
    const {isOnline} = useNetwork();
    const [isComplete, setIsComplete] = useState(false);

    const defaultValues: formSchema = {
        name: "",
        teacherId: "",
        departmentId: departmentId ? departmentId : "",
    };

    // Setup form with the current step schema
    const {control, reset, handleSubmit, setValue} = useForm<formSchema>({
        resolver: zodResolver(addClassSchema),
        defaultValues,
    });

    const orgId = activeOrganization?.id
    const {data: departmentsTeachers, isLoading: loadingDepartments} = useQuery({
        queryKey: ['departments', orgId, 'teachers'],
        queryFn: getDepartmentTeachers,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const departments = departmentsTeachers ?? []

    const selectedDepartment = useWatch({
        control: control,
        name: "departmentId",
    })

    const selectedDepartmentData = departments?.find((d) => d.id === selectedDepartment)
    const teachers = selectedDepartmentData?.teachers ?? []

    const queryClient = useQueryClient();
    const {mutate, isPending: addingClass} = useMutation({
        mutationFn: addClass,
        mutationKey: ['add-class'],
        onSuccess: () => {
            setIsComplete(true)
            onCompleteChange?.(true)
            toast.success("Class added successfully")
            queryClient.invalidateQueries({queryKey: ['all-classes', orgId]})
            queryClient.invalidateQueries({queryKey: ['departments', orgId]})
        },
        onError: (error) => {
            toast.error(error.message || "Failed to add class")
        }
    })

    // Form Submission
    const onSubmit = (data: formSchema) => {
        mutate(data)
    };

    // Reset all steps and form data
    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        reset(defaultValues);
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
                                onSubmit={handleSubmit(onSubmit)}
                                className="space-y-4"
                            >
                                <FieldGroup>
                                    <FieldSet>
                                        <div className="space-y-2">
                                            <Controller
                                                name="name"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Class Name</FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="name"
                                                            disabled={addingClass}
                                                            placeholder="Enter class name"
                                                            aria-invalid={fieldState.invalid}
                                                            aria-describedby={
                                                                fieldState.invalid ? "name-error" : undefined
                                                            }
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="name-error"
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
                                                name="departmentId"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Department</FieldLabel>
                                                        <Select
                                                            name={field.name}
                                                            value={field.value ?? ""}
                                                            onValueChange={(value) => {
                                                                field.onChange(value)
                                                                setValue("teacherId", "")
                                                            }}
                                                            disabled={addingClass || !!departmentId}
                                                        >
                                                            <SelectTrigger
                                                                id="department-id-trigger"
                                                                aria-invalid={fieldState.invalid}
                                                            >
                                                                <SelectValue placeholder="Select department"/>
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {loadingDepartments ? (
                                                                    <SelectItem disabled value="loading">
                                                                        Loading...
                                                                    </SelectItem>
                                                                ) : departments.length === 0 ? (
                                                                    <SelectItem disabled value="none">
                                                                        No department found
                                                                    </SelectItem>
                                                                ) : (
                                                                    departments.map((d) => (
                                                                        <SelectItem key={d.id}
                                                                                    value={d.id}>{capitalizeFirstLetter(d.name)}</SelectItem>
                                                                    ))
                                                                )}
                                                            </SelectContent>
                                                        </Select>
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="department-id-error"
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
                                                name="teacherId"
                                                control={control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Class Teacher</FieldLabel>
                                                        <Select
                                                            name={field.name}
                                                            value={field.value ?? undefined}
                                                            disabled={!selectedDepartment || addingClass}
                                                            onValueChange={(value) => {
                                                                field.onChange(value);
                                                            }}
                                                        >
                                                            <SelectTrigger
                                                                id="teacher-id-trigger"
                                                                aria-invalid={fieldState.invalid}
                                                            >
                                                                <SelectValue placeholder={
                                                                    selectedDepartment
                                                                        ? "Select teacher"
                                                                        : "Select department first"
                                                                }/>
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {teachers.length === 0 ? (
                                                                    <SelectItem value="not-found" disabled>
                                                                        No teachers found
                                                                    </SelectItem>
                                                                ) : (
                                                                    teachers.map((t) => (
                                                                        <SelectItem key={t.id}
                                                                                    value={t.id}>{capitalizeFirstLetter(t.name)}</SelectItem>
                                                                    ))
                                                                )}
                                                            </SelectContent>
                                                        </Select>
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="teacher-id-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                )}
                                            />
                                        </div>
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex flex-col items-end gap-3 pt-4">
                                    <Button className="cursor-pointer" type="submit"
                                            disabled={addingClass || !isOnline}>
                                        {addingClass ? (
                                            <>
                                                <CustomLoader/>&nbsp;Submitting...
                                            </>
                                        ) : (
                                            "Submit"
                                        )}
                                    </Button>
                                    {!isOnline && (
                                        <p className="text-xs text-yellow-600 font-medium">
                                            You must be online to perform this action
                                        </p>
                                    )}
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
