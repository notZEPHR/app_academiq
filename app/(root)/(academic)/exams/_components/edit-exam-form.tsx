"use client";

import React from "react";
import {z} from "zod";
import {Controller, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Button} from "@/components/ui/button";
import {Info} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {editExamSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getAllClasses} from "@/lib/actions/db-queries";
import {toast} from "sonner";
import {Textarea} from "@/components/ui/textarea";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {Exam} from "@/types/utils";
import {editExam} from "@/lib/actions/user-actions";
import {useExamStore} from "@/lib/store/exam-store";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";


type formSchema = z.infer<typeof editExamSchema>

interface ExamFormProps {
    initialData: Exam;
}

export default function EditExamForm({initialData}: ExamFormProps) {
    const open = useExamStore((s) => s.open)
    const closeDialog = useExamStore((s) => s.closeDialog)
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()


    // Setup form with the current step schema
    const {handleSubmit, reset, control} = useForm<formSchema>({
        resolver: zodResolver(editExamSchema),
        defaultValues: {
            id: initialData.id,
            name: initialData.name,
            classes: initialData.classes?.map((cls) => cls.id) || [],
            date: initialData.date,
            startTime: initialData.startTime,
            endTime: initialData.endTime,
            description: initialData.description || "",
        },
    });

    React.useEffect(() => {
        if (open && initialData) {
            reset({
                id: initialData.id,
                name: initialData.name,
                classes: initialData.classes?.map((cls) => cls.id) || [],
                date: initialData.date,
                startTime: initialData.startTime,
                endTime: initialData.endTime,
                description: initialData.description || "",
            });
        }
    }, [open, initialData, reset]);

    const watchStartTime = useWatch({control, name: "startTime"})
    const queryClient = useQueryClient();

    const orgId = activeOrganization?.id

    const {data: allClasses, isLoading: loadingClasses} = useQuery({
        queryKey: ['all-classes', orgId],
        queryFn: getAllClasses,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const classes = allClasses?.map((cls) => {
        return {
            label: cls.name,
            value: cls.id,
        }
    }) || []

    const {mutate, isPending} = useMutation({
        mutationFn: editExam,
        mutationKey: ['edit-exam'],
        onSuccess: () => {
            toast.success("Exam edited successfully!");
            closeDialog()
            queryClient.invalidateQueries({queryKey: ['all-exams']})
        },
        onError: (error) => {
            console.error("Error editing exam:", error);
            toast.error(error.message || "Failed to edit exam. Please try again.");
        },
    })

    // Form Submission
    const onSubmit = (data: formSchema) => {
        mutate(data)
    };

    return (
        <div className="w-full max-h-[60vh] overflow-y-auto mx-auto p-6 rounded-lg bg-card/40">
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
                                            disabled={isPending}
                                            loading={loadingClasses}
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
                        onClick={closeDialog}
                        disabled={isPending}
                    >
                        Cancel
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
        </div>
    );
}
