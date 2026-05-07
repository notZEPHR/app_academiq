"use client";

import {useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {CheckCircle2, Info} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {addExamSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getDepartmentClasses} from "@/lib/actions/db-queries";
import {toast} from "sonner";
import {Textarea} from "@/components/ui/textarea";
import {addExam} from "@/lib/actions/user-actions";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";


type formSchema = z.infer<typeof addExamSchema>

interface ClassFormProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function AddClassForm({className, onCompleteChange}: ClassFormProps) {
    const [isComplete, setIsComplete] = useState(false);
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const defaultValues: formSchema = {
        name: "",
        departmentId: "",
        classes: [],
        date: "",
        startTime: "",
        endTime: "",
        description: "",
    };

    // Setup form with the current step schema
    const {handleSubmit, reset, control, setValue} = useForm<formSchema>({
        resolver: zodResolver(addExamSchema),
        defaultValues,
    });

    const watchStartTime = useWatch({control, name: "startTime"})
    const queryClient = useQueryClient();

    const orgId = activeOrganization?.id;

    const {data: departmentClasses, isLoading: loadingDepartments} = useQuery({
        queryKey: ['departments', orgId, 'classes'],
        queryFn: getDepartmentClasses,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const departments = departmentClasses?.map((dep) => {
        return {
            label: dep.name,
            value: dep.id,
        }
    }) || []

    const selectedDepartment = useWatch({control, name: "departmentId"})

    const classes = departmentClasses
        ?.filter((d) => d.id === selectedDepartment)
        ?.flatMap((d) => {
            return d.classes.map((cls) => ({
                label: cls.name,
                value: cls.id,
            }))
        })

    const {mutate, isPending} = useMutation({
        mutationFn: addExam,
        mutationKey: ['add-exam'],
        onSuccess: () => {
            setIsComplete(true);
            onCompleteChange?.(true);
            toast.success("Exam added successfully!");
            queryClient.invalidateQueries({queryKey: ['all-exams']})
        },
        onError: (error) => {
            console.error("Error adding exam:", error);
            toast.error(error.message || "Failed to add exam. Please try again.");
        },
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
        <div className={cn("w-full max-h-[60vh] overflow-y-auto mx-auto p-6 rounded-lg bg-card/40", className)}>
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
                                    <FieldSet className="grid gap-4 sm:grid-cols-2">
                                        <Controller
                                            name="name"
                                            control={control}
                                            render={({field, fieldState}) => (
                                                <div className="flex flex-col gap-2">
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Exam Name</FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="name"
                                                            placeholder="Enter exam name"
                                                            disabled={isPending}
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
                                                </div>
                                            )}
                                        />

                                        <Controller
                                            name="date"
                                            control={control}
                                            render={({field, fieldState}) => (
                                                <div className="flex flex-col gap-2">
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Exam Date</FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="date"
                                                            placeholder="Enter exam date"
                                                            type="date"
                                                            disabled={isPending}
                                                            aria-invalid={fieldState.invalid}
                                                            aria-describedby={
                                                                fieldState.invalid ? "date-error" : undefined
                                                            }
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="date-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                </div>
                                            )}
                                        />

                                        <Controller
                                            name="departmentId"
                                            control={control}
                                            render={({field, fieldState}) => (
                                                <div className="flex flex-col gap-2 sm:col-span-2">
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Department</FieldLabel>
                                                        <Select
                                                            value={field.value ?? ""}
                                                            onValueChange={(value) => {
                                                                field.onChange(value)
                                                                setValue("classes", [])
                                                            }}
                                                            disabled={isPending}
                                                        >
                                                            <SelectTrigger>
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
                                                                        <SelectItem key={d.value}
                                                                                    value={d.value}>{capitalizeFirstLetter(d.label)}</SelectItem>
                                                                    ))
                                                                )}
                                                            </SelectContent>
                                                        </Select>
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="name-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                </div>
                                            )}
                                        />

                                        <Controller
                                            name="classes"
                                            control={control}
                                            render={({field, fieldState}) => (
                                                <div className="flex flex-col gap-2 sm:col-span-2">
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Classes</FieldLabel>
                                                        <MultiSelector
                                                            value={Array.isArray(field.value) ? field.value : []}
                                                            options={classes}
                                                            onChange={(val) => field.onChange(val)}
                                                            type="classes"
                                                            disabled={isPending || !selectedDepartment}
                                                            loading={loadingDepartments}
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="classes-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                </div>
                                            )}
                                        />

                                        <Controller
                                            name="startTime"
                                            control={control}
                                            render={({field, fieldState}) => (
                                                <div className="flex flex-col gap-2">
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Start Time</FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="startTime"
                                                            placeholder="Enter the start time"
                                                            type="time"
                                                            disabled={isPending}
                                                            aria-invalid={fieldState.invalid}
                                                            aria-describedby={
                                                                fieldState.invalid ? "start-time-error" : undefined
                                                            }
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="start-time-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                </div>
                                            )}
                                        />

                                        <Controller
                                            name="endTime"
                                            control={control}
                                            render={({field, fieldState}) => (
                                                <div className="flex flex-col gap-2">
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>End Time</FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="endTime"
                                                            placeholder="Enter the end time"
                                                            type="time"
                                                            min={watchStartTime}
                                                            disabled={isPending}
                                                            aria-invalid={fieldState.invalid}
                                                            aria-describedby={
                                                                fieldState.invalid ? "end-time-error" : undefined
                                                            }
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="end-time-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                </div>
                                            )}
                                        />

                                        <Controller
                                            name="description"
                                            control={control}
                                            render={({field, fieldState}) => (
                                                <div className="flex flex-col gap-2 sm:col-span-2">
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>
                                                            Description
                                                            <TooltipProvider>
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Info
                                                                            className="h-4 w-4 my-1 stroke-primary cursor-help"/>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>Enter additional
                                                                        information</TooltipContent>
                                                                </Tooltip>
                                                            </TooltipProvider>
                                                        </FieldLabel>
                                                        <Textarea
                                                            value={field.value ?? ""}
                                                            onChange={field.onChange}
                                                            placeholder="Optional"
                                                            disabled={isPending}
                                                            className="min-h-[120px]"
                                                            aria-invalid={fieldState.invalid}
                                                            aria-describedby={
                                                                fieldState.invalid ? "description-error" : undefined
                                                            }
                                                        />
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="description-error"
                                                                errors={[fieldState.error]}
                                                                className="form-error"
                                                            />
                                                        )}
                                                    </Field>
                                                </div>
                                            )}
                                        />
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex justify-between pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="cursor-pointer"
                                        disabled={isPending}
                                        onClick={resetAll}
                                    >
                                        Reset
                                    </Button>
                                    <Button className="cursor-pointer" type="submit" disabled={isPending || !isOnline}>
                                        {!isOnline ? (
                                            <p className="text-xs text-yellow-600 font-medium">
                                                Network error
                                            </p>
                                        ) : isPending ? (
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
                    <h2 className="text-2xl font-bold mb-2">Exam Scheduled!</h2>
                    <p className="text-muted-foreground mb-6">
                        Examination has been successfully scheduled.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Schedule Another
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}
