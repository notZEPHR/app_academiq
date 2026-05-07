"use client";

import {useEffect} from "react";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Button} from "@/components/ui/button";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {editAssignmentSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {Assignment} from "@/types/utils";
import {useAssignmentStore} from "@/lib/store/assignment-store";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getAllClasses} from "@/lib/actions/db-queries";
import {toast} from "sonner";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {Info} from "lucide-react";
import {Textarea} from "@/components/ui/textarea";
import {editAssignment} from "@/lib/actions/user-actions";
import {toDateTimeLocal} from "@/lib/utils";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.infer<typeof editAssignmentSchema>;

interface EditAssignmentFormProps {
    initialData: Assignment;
}

export default function EditAssignmentForm({initialData}: EditAssignmentFormProps) {
    const open = useAssignmentStore((s) => s.open)
    const closeDialog = useAssignmentStore((s) => s.closeDialog)
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id

    const defaultValues: FormSchema = {
        id: initialData.id,
        name: initialData.name,
        description: initialData.description,
        classes: initialData.classes?.map((cls) => cls.id) || [],
        deadlineDate: toDateTimeLocal(initialData.deadlineDate),
    }

    const {reset, handleSubmit, control} = useForm<FormSchema>({
        resolver: zodResolver(editAssignmentSchema),
        defaultValues,
    });

    useEffect(() => {
        if (open && initialData) {
            reset({
                id: initialData.id,
                name: initialData.name,
                description: initialData.description,
                classes: initialData.classes?.map((cls) => cls.id) || [],
                deadlineDate: toDateTimeLocal(initialData.deadlineDate),
            });
        }
    }, [open, initialData, reset]);

    const queryClient = useQueryClient();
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
        mutationFn: editAssignment,
        mutationKey: ['edit-assignment'],
        onSuccess: () => {
            toast.success("Assignment edited successfully!");
            closeDialog()
            queryClient.invalidateQueries({queryKey: ['all-assignments', orgId]})
        },
        onError: (error) => {
            console.error("Error editing assignment:", error);
            toast.error(error.message || "Failed to edit assignment. Please try again.");
        },
    })

    const onSubmit = (data: FormSchema) => {
        mutate(data)
    };

    return (
        <div className="w-full max-h-[40vh] overflow-y-auto mx-auto p-6 rounded-lg bg-card/40">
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
                                        <FieldLabel>Assignment Name</FieldLabel>
                                        <Input
                                            {...field}
                                            id="name"
                                            placeholder="Enter assignment name"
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
                                )}
                            />
                        </div>

                        <div className="space-y-2">
                            <Controller
                                name="classes"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Classes</FieldLabel>
                                        <MultiSelector
                                            value={Array.isArray(field.value) ? field.value : []}
                                            options={classes}
                                            type="classes"
                                            loading={loadingClasses}
                                            disabled={isPending}
                                            onChange={(val) => field.onChange(val)}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError
                                                id="classes-error"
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
                                name="deadlineDate"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Deadline</FieldLabel>
                                        <Input
                                            {...field}
                                            id="deadline"
                                            type="datetime-local"
                                            placeholder="select deadline date"
                                            disabled={isPending}
                                            aria-invalid={fieldState.invalid}
                                            aria-describedby={
                                                fieldState.invalid ? "deadline-date-error" : undefined
                                            }
                                        />
                                        {fieldState.invalid && (
                                            <FieldError
                                                id="deadline-date-error"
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
                                name="description"
                                control={control}
                                render={({field, fieldState}) => (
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
                                )}
                            />
                        </div>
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

