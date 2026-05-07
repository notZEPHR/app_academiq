"use client";

import React, {useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useFieldArray, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {CheckCircle2, Trash2} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {editPeriodsSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {editPeriods} from "@/lib/actions/user-actions";
import {Period} from "@/types/utils";
import {toast} from "sonner";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.infer<typeof editPeriodsSchema>;

interface EditPeriodsFormProps {
    periodData: Period[];
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function EditPeriodsForm({periodData, className, onCompleteChange}: EditPeriodsFormProps) {
    const [isComplete, setIsComplete] = useState(false);
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization();

    const defaultValues: FormSchema = {
        periods: periodData.flat().map((p) => ({
            id: p.id,
            name: p.name,
            startTime: p.startTime.slice(0, 5).slice(0, 5),
            endTime: p.endTime.slice(0, 5),
        }))
    };

    const queryClient = useQueryClient();
    const orgId = activeOrganization?.id

    const {mutate, isPending} = useMutation({
        mutationFn: editPeriods,
        mutationKey: ["edit-periods",],
        onSuccess: () => {
            toast.success("Periods updated successfully!");
            setIsComplete(true);
            onCompleteChange?.(true);
            queryClient.invalidateQueries({queryKey: ["periods", orgId]})
            queryClient.invalidateQueries({queryKey: ["class-timetable", orgId]})
        },
        onError: (error) => {
            console.error("Error updating periods:", error);
            toast.error("Error updating periods");
        },
    })
    const {control, reset, handleSubmit} = useForm<FormSchema>({
        resolver: zodResolver(editPeriodsSchema),
        defaultValues,
    });

    const {fields, append, remove} = useFieldArray({
        control,
        name: "periods"
    })

    React.useEffect(() => {
        if (periodData.length) {
            reset({
                periods: periodData.flat().map((p) => ({
                    id: p.id,
                    name: p.name,
                    startTime: p.startTime.slice(0, 5),
                    endTime: p.endTime.slice(0, 5),
                }))
            });
        }
    }, [periodData, reset])

    const onSubmit = (data: FormSchema) => {
        mutate(data)
    };

    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        reset(defaultValues);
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
                                onSubmit={handleSubmit(onSubmit)}
                                className="space-y-6"
                            >
                                <FieldGroup>
                                    {/* Periods */}
                                    <FieldSet className="max-h-[50vh] space-y-2 overflow-y-auto">
                                        {fields.map((fieldItem, index) => (
                                            <div key={fieldItem.id} className="grid grid-cols-4 gap-4 items-end">
                                                {/* Period Name */}
                                                <Controller
                                                    name={`periods.${index}.name`}
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>Period</FieldLabel>
                                                            <Input {...field}/>
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    )}
                                                />

                                                {/* Start Time */}
                                                <Controller
                                                    name={`periods.${index}.startTime`}
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>Start Time</FieldLabel>
                                                            <Input
                                                                {...field}
                                                                type="time"
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    )}
                                                />

                                                {/*End Time*/}
                                                <Controller
                                                    name={`periods.${index}.endTime`}
                                                    control={control}
                                                    render={({field, fieldState}) => (
                                                        <Field data-invalid={fieldState.invalid}>
                                                            <FieldLabel>End Time</FieldLabel>
                                                            <Input
                                                                {...field}
                                                                type="time"
                                                            />
                                                            {fieldState.invalid && (
                                                                <FieldError
                                                                    errors={[fieldState.error]}
                                                                    className="form-error"
                                                                />
                                                            )}
                                                        </Field>
                                                    )}
                                                />

                                                {/*Remove Row*/}
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    className="cursor-pointer h-10 w-10 text-destructive hover:bg-destructive hover:text-white"
                                                    onClick={() => remove(index)}
                                                >
                                                    <Trash2/>
                                                </Button>
                                            </div>
                                        ))}

                                        {/*Add Row*/}
                                        <Button
                                            type="button"
                                            onClick={() => append({
                                                name: "",
                                                startTime: "",
                                                endTime: "",
                                            })}
                                        >
                                            Add period
                                        </Button>
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex justify-end gap-3 pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="cursor-pointer"
                                        disabled={isPending}
                                        onClick={resetAll}
                                    >
                                        Reset
                                    </Button>
                                    <Button
                                        className="cursor-pointer"
                                        type="submit"
                                        disabled={isPending || !isOnline}
                                    >
                                        {!isOnline ? (
                                            <p className="text-xs text-yellow-600 font-medium">
                                                Network error
                                            </p>
                                        ) : isPending ? (
                                            <>
                                                <CustomLoader/>&nbsp;Updating...
                                            </>
                                        ) : (
                                            "Update Periods"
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
                    <h2 className="text-2xl font-bold mb-2">Periods Created!</h2>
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
