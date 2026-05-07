"use client";

import {useState} from "react";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";

import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {CheckCircle2} from "lucide-react";
import {addDepartmentSchema} from "@/lib/formSchemas";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getAllTeachers} from "@/lib/actions/db-queries";
import {toast} from "sonner";
import {addDepartment} from "@/lib/actions/user-actions";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";


type FormSchema = z.infer<typeof addDepartmentSchema>;

interface AddDepartmentFormProps {
    className?: string;
    submitLabel?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

const defaultValues: FormSchema = {
    name: "",
    head: "",
};

export default function AddDepartmentForm({
                                              className,
                                              submitLabel = "Submit",
                                              onCompleteChange,
                                          }: AddDepartmentFormProps) {
    const [isComplete, setIsComplete] = useState(false);
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id

    const form = useForm<FormSchema>({
        resolver: zodResolver(addDepartmentSchema),
        defaultValues,
    });

    const queryClient = useQueryClient()
    const {data: allTeachers, isLoading: loadingTeachers} = useQuery({
        queryKey: ['teachers', orgId],
        queryFn: getAllTeachers,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const teachers = allTeachers ?? []

    const {mutate, isPending} = useMutation({
        mutationFn: addDepartment,
        mutationKey: ['add-department', orgId],
        onSuccess: () => {
            setIsComplete(true);
            onCompleteChange?.(true);
            toast.success("Department added successfully");
            queryClient.invalidateQueries({queryKey: ['departments', orgId]})
        },
        onError: (error) => {
            console.error("Error adding department:", error);
            toast.error(error.message || "Failed to add department");
        }
    })

    const onSubmit = (data: FormSchema) => {
        mutate(data);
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
                    <AnimatePresence>
                        <MotionDiv
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            transition={{duration: 0.3}}
                        >
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FieldGroup>
                                    <FieldSet>
                                        <div className="space-y-5">
                                            <Controller
                                                name="name"
                                                control={form.control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Department Name</FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="name"
                                                            placeholder="e.g. Science"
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

                                            <Controller
                                                name="head"
                                                control={form.control}
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Department Head</FieldLabel>
                                                        <Select
                                                            value={field.value ?? ""}
                                                            onValueChange={field.onChange}
                                                            disabled={isPending || teachers.length === 0}
                                                        >
                                                            <SelectTrigger aria-invalid={fieldState.invalid}>
                                                                <SelectValue
                                                                    placeholder={teachers.length === 0 ? "No teachers found" : "Select department head"}
                                                                />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {loadingTeachers ? (
                                                                    <SelectItem disabled value="loading">
                                                                        Loading...
                                                                    </SelectItem>
                                                                ) : (
                                                                    teachers?.map((t) => (
                                                                        <SelectItem
                                                                            key={`${t.id}-${t.name}`}
                                                                            value={t.id}
                                                                        >
                                                                            {capitalizeFirstLetter(t.name)}
                                                                        </SelectItem>
                                                                    ))
                                                                )}
                                                            </SelectContent>
                                                        </Select>
                                                        {fieldState.invalid && (
                                                            <FieldError
                                                                id="head-error"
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
                                                <CustomLoader/>&nbsp;Saving...
                                            </>
                                        ) : (
                                            submitLabel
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
                    <h2 className="text-2xl font-bold mb-2">Department saved!</h2>
                    <p className="text-muted-foreground mb-6">
                        Your department details have been recorded. You can close this dialog or add another one.
                    </p>
                    <Button
                        className="cursor-pointer mt-5"
                        onClick={resetAll}
                    >
                        Add Another
                    </Button>
                </MotionDiv>
            )}

        </div>
    );
}


