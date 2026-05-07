"use client"

import {useEffect, useState} from 'react'
import {uploadFinanceRecordSchema} from "@/lib/formSchemas";
import z from "zod";
import {useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {cn} from "@/lib/utils";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {FieldGroup, FieldSet} from "@/components/ui/field";
import {Button} from "@/components/ui/button";
import CustomLoader from "@/components/custom-loader";
import {CheckCircle2} from "lucide-react";
import {SelectField} from "@/app/(root)/(resources)/finance/_components/select-field";
import {SalarySection} from "@/app/(root)/(resources)/finance/_components/salary-section";
import {ExpenseSection} from "@/app/(root)/(resources)/finance/_components/expense-section";
import {FeeSection} from "@/app/(root)/(resources)/finance/_components/fee-section";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {addRecord} from "@/lib/actions/user-actions";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

export type FormSchema = z.infer<typeof uploadFinanceRecordSchema>

interface RecordFormProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

const AddFinanceRecordForm = ({className, onCompleteChange}: RecordFormProps) => {
    const [isComplete, setIsComplete] = useState(false);
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const getDefaultValues = (type: string): FormSchema => {
        switch (type) {
            case "salary":
                return {
                    type: "salary",
                    category: "",
                    name: "",
                    amount: "",
                    date: "",
                };

            case "expense":
                return {
                    type: "expense",
                    name: "",
                    amount: "",
                    date: "",
                    receipt: null
                };

            case "fee":
                return {
                    type: "fee",
                    class: "",
                    name: "",
                    amount: "",
                    date: "",
                    receipt: null
                };

            default:
                return {
                    type: "salary",
                    category: "",
                    name: "",
                    amount: "",
                    date: "",
                }
        }
    }

    // Setup form with the current step schema
    const {control, reset, handleSubmit, setValue, clearErrors} = useForm<FormSchema>({
        resolver: zodResolver(uploadFinanceRecordSchema),
        defaultValues: getDefaultValues("salary"),
    });

    const selectedType = useWatch({control, name: "type"});
    const selectedCategory = useWatch({control, name: "category"});
    const selectedClass = useWatch({control, name: "class"})

    useEffect(() => {
        if (selectedType && selectedType !== "salary") {
            reset(getDefaultValues(selectedType));
        }
        clearErrors()
    }, [selectedType, reset, clearErrors]);

    const queryClient = useQueryClient()
    const orgId = activeOrganization?.id

    const {mutate, isPending} = useMutation({
        mutationKey: ["record", orgId, selectedType],
        mutationFn: addRecord,
        onSuccess: () => {
            setIsComplete(true)
            onCompleteChange?.(true);
            toast.success("Record added!")
            queryClient.invalidateQueries({queryKey: ["records", orgId]})
            queryClient.invalidateQueries({queryKey: ["total-revenue", orgId]})
            queryClient.invalidateQueries({queryKey: ["total-expenses", orgId]})
        },
        onError: (error: any) => {
            console.error(error)
            toast.error(error.message || "Failed to add teacher");
        }
    })

    // Form Submission
    const onSubmit = (data: FormSchema) => {
        mutate(data)
    };

    // Reset all steps and form data
    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        reset(getDefaultValues("salary"));
    }

    return (
        <div className={cn("contents", className)}>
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
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="space-y-2">
                                                <SelectField
                                                    name="type"
                                                    label="Record Type"
                                                    control={control}
                                                    options={[
                                                        {label: "Salary", value: "salary"},
                                                        {label: "Expense", value: "expense"},
                                                        {label: "Fee", value: "fee"},
                                                    ]}
                                                    placeholder="Choose record type"
                                                    disabled={isPending}
                                                />
                                            </div>

                                            {selectedType === "salary" && (
                                                <SalarySection
                                                    orgId={orgId}
                                                    control={control}
                                                    selectedCategory={selectedCategory}
                                                    setValue={setValue}
                                                    disabled={isPending}
                                                />
                                            )}

                                            {selectedType === "expense" && (
                                                <ExpenseSection control={control} disabled={isPending}/>
                                            )}

                                            {selectedType === "fee" && (
                                                <FeeSection
                                                    orgId={orgId}
                                                    control={control}
                                                    selectedClass={selectedClass}
                                                    setValue={setValue}
                                                    disabled={isPending}
                                                />
                                            )}
                                        </div>
                                    </FieldSet>
                                </FieldGroup>

                                <div className="flex flex-col items-end gap-3 pt-4">
                                    <Button className="cursor-pointer" type="submit"
                                            disabled={isPending || !isOnline}>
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
                    <h2 className="text-2xl font-bold mb-2">Record Uploaded!</h2>
                    <p className="text-muted-foreground mb-6">
                        Finance record has been successfully uploaded.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Upload another
                    </Button>
                </MotionDiv>
            )}
        </div>
    )
}
export default AddFinanceRecordForm
