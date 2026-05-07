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
import {addSubjectSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {useNetwork} from "@/components/providers/network-provider";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {toast} from "sonner";
import {addSubject} from "@/lib/actions/user-actions";
import {getAllDepartments} from "@/lib/actions/db-queries";
import {useTeacherStore} from "@/lib/store/teacher-store";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.infer<typeof addSubjectSchema>;

interface AddSubjectFormProps {
    departmentId?: string;
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function AddSubjectForm({
                                           departmentId,
                                           className,
                                           onCompleteChange,
                                       }: AddSubjectFormProps) {
    const {activeOrganization} = useOrganization()
    const {isOnline} = useNetwork();
    const [isComplete, setIsComplete] = useState(false);
    const teacherId = useTeacherStore((state) => state.data)?.id

    const queryClient = useQueryClient();
    const orgId = activeOrganization?.id

    const {data: allDepartments, isLoading: loadingDepartments} = useQuery({
        queryKey: ['departments', orgId],
        queryFn: getAllDepartments,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const departments = allDepartments ?? []

    const {control, handleSubmit, reset, setValue} = useForm<FormSchema>({
        resolver: zodResolver(addSubjectSchema),
        defaultValues: {
            name: "",
            departmentId: departmentId ? departmentId : "",
            classes: [],
            teachers: [],
        },
    });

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
        mutationFn: addSubject,
        mutationKey: ['add-subject'],
        onSuccess: () => {
            setIsComplete(true);
            onCompleteChange?.(true);
            queryClient.invalidateQueries({queryKey: ['subjects']});
            queryClient.invalidateQueries({queryKey: ['departments']});
            queryClient.invalidateQueries({queryKey: ['teacher', teacherId]});
        },
        onError: (error: any) => {
            toast.error(error.message || "An unexpected error occurred");
        }

    })

    const onSubmit = (values: FormSchema) => {
        mutate(values)
    };

    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        reset();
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
                                                        value={field.value ?? ""}
                                                        onValueChange={(value) => {
                                                            field.onChange(value)
                                                            setValue("classes", [])
                                                            setValue("teachers", [])
                                                        }}
                                                        disabled={isPending || !!departmentId}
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
                                                        value={Array.isArray(field.value) ? field.value : []}
                                                        options={classes}
                                                        onChange={(val) => field.onChange(val)}
                                                        type="classes"
                                                        disabled={isPending || !selectedDepartment}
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
                                                        value={Array.isArray(field.value) ? field.value : []}
                                                        options={teachers}
                                                        onChange={(val) => field.onChange(val)}
                                                        type="teachers"
                                                        disabled={isPending || !selectedDepartment}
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
                                            <CustomLoader/>&nbsp;Adding...
                                        </>
                                    ) : (
                                        "Add Subject"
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
                    <h2 className="text-2xl font-bold mb-2">Subject Added!</h2>
                    <p className="text-muted-foreground">
                        The subject has been successfully added.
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
