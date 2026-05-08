"use client";

import {useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {editSubjectSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {Subject} from "@/types/utils";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {toast} from "sonner";
import {updateSubject} from "@/lib/actions/user-actions";
import {getAllDepartments} from "@/lib/actions/db-queries";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.infer<typeof editSubjectSchema>;

interface EditSubjectFormProps {
    className?: string;
    initialData: Omit<Subject, "organizationId">;
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function EditSubjectForm({
                                            className,
                                            initialData,
                                            onCompleteChange,
                                        }: EditSubjectFormProps) {
    const [isComplete, setIsComplete] = useState(false);
    const queryClient = useQueryClient();
    const {isOnline} = useNetwork()
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id

    const {data: allDepartments, isLoading: loadingDepartments} = useQuery({
        queryKey: ['departments', orgId],
        queryFn: getAllDepartments,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const {control, handleSubmit} = useForm<FormSchema>({
        resolver: zodResolver(editSubjectSchema),
        defaultValues: {
            id: initialData.id,
            name: capitalizeFirstLetter(initialData.name),
            departmentId: initialData.department.id || "",
            classes: initialData.classes.map((cls) => cls.id) || [],
            teachers: initialData.teachers.map((t) => t.id) || [],
        },
    });

    const departments = allDepartments ?? []
    const selectedDepartment = useWatch({control, name: "departmentId"})

    const allTeachers = allDepartments?.find((d) => d.id === selectedDepartment)?.teachers ?? [];
    const teachers = allTeachers.map(og => ({
        label: capitalizeFirstLetter(og.name),
        value: og.id,
    }))

    const allClasses = allDepartments?.find((d) => d.id === selectedDepartment)?.classes ?? [];
    const classes = allClasses.map(og => ({
        label: capitalizeFirstLetter(og.name),
        value: og.id,
    }))

    const {mutate, isPending} = useMutation({
        mutationFn: updateSubject,
        mutationKey: ['update-subjects', initialData.id],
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
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            <FieldGroup>
                                <FieldSet>
                                    <div className="space-y-4">
                                        {/* Subject Name */}
                                        <Controller
                                            name="name"
                                            control={control}
                                            render={({field, fieldState}) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel>Subject Name</FieldLabel>
                                                    <Input
                                                        {...field}
                                                        disabled={isPending}
                                                        placeholder="Enter subject name"
                                                        aria-invalid={fieldState.invalid}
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

                                        {/* Department */}
                                        <Controller
                                            name="departmentId"
                                            control={control}
                                            render={({field, fieldState}) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel>Department</FieldLabel>
                                                    <Select
                                                        value={field.value}
                                                        onValueChange={field.onChange}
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
                                                            ) : (
                                                                departments?.map((d) => (
                                                                    <SelectItem key={`${d.id}-${d.name}`}
                                                                                value={d.id}>{capitalizeFirstLetter(d.name)}</SelectItem>
                                                                ))
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                    {fieldState.invalid && (
                                                        <FieldError
                                                            errors={[fieldState.error]}
                                                            className="form-error"
                                                        />
                                                    )}
                                                </Field>
                                            )}
                                        />

                                        {/* Classes */}
                                        <Controller
                                            name="classes"
                                            control={control}
                                            render={({field, fieldState}) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel>Classes</FieldLabel>
                                                    <MultiSelector
                                                        value={field.value ?? []}
                                                        options={classes}
                                                        onChange={field.onChange}
                                                        disabled={isPending}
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

                                        {/* Teachers */}
                                        <Controller
                                            name="teachers"
                                            control={control}
                                            render={({field, fieldState}) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel>Teachers</FieldLabel>
                                                    <MultiSelector
                                                        value={field.value ?? []}
                                                        options={teachers}
                                                        onChange={field.onChange}
                                                        disabled={isPending}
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
                                    </div>
                                </FieldSet>
                            </FieldGroup>

                            <div className="flex flex-col items-end gap-3 pt-4">
                                <Button className="cursor-pointer" type="submit" disabled={isPending || !isOnline}>
                                    {isPending ? (
                                        <>
                                            <CustomLoader/>&nbsp;Updating...
                                        </>
                                    ) : (
                                        "Update Subject"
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
