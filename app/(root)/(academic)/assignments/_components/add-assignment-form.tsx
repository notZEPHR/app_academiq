"use client";

import {useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {CheckCircle2, Info} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {addAssignmentSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getAllClasses} from "@/lib/actions/db-queries";
import {toast} from "sonner";
import {addAssignment} from "@/lib/actions/user-actions";
import {z} from "zod";
import {Textarea} from "@/components/ui/textarea";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.infer<typeof addAssignmentSchema>

interface ClassFormProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function AddClassForm({className, onCompleteChange}: ClassFormProps) {
    const [isComplete, setIsComplete] = useState(false);
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization();
    const orgId = activeOrganization?.id;

    const defaultValues: FormSchema = {
        name: "",
        description: "",
        classes: [],
        deadlineDate: "",
    };

    const queryClient = useQueryClient()
    const {data: allClasses, isLoading: loadingClasses} = useQuery({
        queryKey: ['all-classes', orgId],
        queryFn: getAllClasses,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const classes = allClasses?.map((cls) => {
        return {
            label: capitalizeFirstLetter(cls.name),
            value: cls.id,
        }
    }) ?? []

    // Setup form with the current step schema
    const form = useForm<FormSchema>({
        resolver: zodResolver(addAssignmentSchema),
        defaultValues,
    });

    const {mutate, isPending} = useMutation({
        mutationFn: addAssignment,
        mutationKey: ['add-assignment'],
        onSuccess: () => {
            setIsComplete(true);
            onCompleteChange?.(true);
            toast.success("Assignment added successfully");
            queryClient.invalidateQueries({queryKey: ['all-assignments']})
        },
        onError: (error) => {
            console.error("Error adding assignment:", error);
            toast.error("Failed to add assignment");
        },
    })

    // Form Submission
    const onSubmit = (data: FormSchema) => {
        mutate(data)
    };

    // Reset all steps and form data
    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        form.reset(defaultValues);
    }

    return (
        <div className={cn("w-full max-h-[70vh] overflow-y-auto mx-auto p-6 rounded-lg bg-card/40", className)}>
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
                                        <div className="space-y-2">
                                            <Controller
                                                name="name"
                                                control={form.control}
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
                                                control={form.control}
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
                                                control={form.control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Deadline</FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="deadlineDate"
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
                                                control={form.control}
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

                                <div className="flex flex-col items-end gap-3 pt-4">
                                    <Button className="cursor-pointer" type="submit" disabled={isPending || !isOnline}>
                                        {isPending ? (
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
                    <h2 className="text-2xl font-bold mb-2">Assignment Added!</h2>
                    <p className="text-muted-foreground mb-6">
                        The Assignment has been successfully created.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Add another
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}
