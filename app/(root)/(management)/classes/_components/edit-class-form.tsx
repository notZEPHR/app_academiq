"use client";

import React, {useMemo} from "react";
import {z} from "zod";
import {Controller, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {capitalizeFirstLetter} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet,} from "@/components/ui/field";
import {editClassSchema} from "@/lib/formSchemas";
import {Input} from "@/components/ui/input";
import CustomLoader from "@/components/custom-loader";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Class} from "@/types/utils";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {getDepartmentTeachers} from "@/lib/actions/db-queries";
import {updateClass} from "@/lib/actions/user-actions";
import {useClassStore} from "@/lib/store/class-store";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.infer<typeof editClassSchema>;

type EditedClass = Omit<Class, "subjects" | "students">

interface EditClassFormProps {
    initialData: EditedClass;
}


export default function EditClassForm({initialData}: EditClassFormProps) {
    const open = useClassStore((s) => s.open)
    const closeDialog = useClassStore((s) => s.closeDialog)
    const {isOnline} = useNetwork()
    const {activeOrganization} = useOrganization()

    const {control, reset, handleSubmit, setValue} = useForm<FormSchema>({
        resolver: zodResolver(editClassSchema),
        defaultValues: {
            id: initialData.id,
            name: capitalizeFirstLetter(initialData.name),
            departmentId: initialData.department.id,
            teacherId: initialData.classTeacher.id
        },
    });

    const orgId = activeOrganization?.id
    const {data: departmentsTeachers, isLoading: loadingDepartments} = useQuery({
        queryKey: ['departments', orgId, 'teachers'],
        queryFn: getDepartmentTeachers,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const departments = useMemo(() => departmentsTeachers ?? [], [departmentsTeachers])

    const selectedDepartment = useWatch({control: control, name: "departmentId"})

    const teachers = useMemo(() => {
        return departmentsTeachers?.find((d) => d.id === selectedDepartment)?.teachers ?? [];
    }, [departmentsTeachers, selectedDepartment])

    React.useEffect(() => {
        if (open && initialData) {
            reset({
                id: initialData.id,
                name: capitalizeFirstLetter(initialData.name),
                departmentId: initialData.department.id,
                teacherId: initialData.classTeacher.id
            });
        }
    }, [open, initialData, reset]);

    const queryClient = useQueryClient()
    const {mutate, isPending} = useMutation({
        mutationFn: updateClass,
        mutationKey: ['update-class', initialData?.id],
        onSuccess: () => {
            toast.success("Class updated!")
            closeDialog()
            queryClient.invalidateQueries({
                queryKey: ['all-classes', orgId],
            })
        },
        onError: (error) => {
            console.error(error)
            toast.error(error.message || "Failed to update class")
        }
    })

    const onSubmit = (data: FormSchema) => {
        const id = initialData?.id;
        if (!id) {
            return toast.error("Class not found")
        }

        mutate(data)
    };

    return (
        <div className="w-full mx-auto p-6 rounded-lg bg-card/40">
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4"
            >
                <div className="flex flex-col gap-4">
                    <FieldGroup>
                        <FieldSet>
                            {/*<Controller*/}
                            {/*    name="id"*/}
                            {/*    control={control}*/}
                            {/*    render={({field, fieldState}) => (*/}
                            {/*        <Field data-invalid={fieldState.invalid}>*/}
                            {/*            <FieldLabel></FieldLabel>*/}
                            {/*            <Input*/}
                            {/*                {...field}*/}
                            {/*                id="id"*/}
                            {/*                type="hidden"*/}
                            {/*                placeholder=""*/}
                            {/*                aria-invalid={fieldState.invalid}*/}
                            {/*                aria-describedby={*/}
                            {/*                    fieldState.invalid ? "id-error" : undefined*/}
                            {/*                }*/}
                            {/*            />*/}
                            {/*        </Field>*/}
                            {/*    )}*/}
                            {/*/>*/}
                            <div className="space-y-2">
                                <Controller
                                    name="name"
                                    control={control}
                                    render={({field, fieldState}) => (
                                        <div className="flex flex-col gap-2 sm:col-span-2">
                                            <Field data-invalid={fieldState.invalid}>
                                                <FieldLabel>Class Name</FieldLabel>
                                                <Input
                                                    {...field}
                                                    id="name"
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
                                                    name={field.name}
                                                    value={field.value ?? undefined}
                                                    onValueChange={(value) => {
                                                        field.onChange(value)
                                                        setValue("teacherId", "")
                                                    }}
                                                >
                                                    <SelectTrigger
                                                        id="departmentId-trigger"
                                                        aria-invalid={fieldState.invalid}
                                                    >
                                                        <SelectValue
                                                            placeholder="Select department"/>
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {loadingDepartments ? (
                                                            <SelectItem disabled
                                                                        value="loading">
                                                                Loading...
                                                            </SelectItem>
                                                        ) : (
                                                            departments?.map((d) => (
                                                                <SelectItem key={d.id}
                                                                            value={d.id}>{capitalizeFirstLetter(d.name)}</SelectItem>
                                                            ))
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                                {fieldState.invalid && (
                                                    <FieldError
                                                        id="departmentId-error"
                                                        errors={[fieldState.error]}
                                                        className="form-error"
                                                    />
                                                )}
                                            </Field>
                                        </div>
                                    )}
                                />
                                <Controller
                                    name="teacherId"
                                    control={control}
                                    render={({field, fieldState}) => (
                                        <div className="flex flex-col gap-2 sm:col-span-2">
                                            <Field data-invalid={fieldState.invalid}>
                                                <FieldLabel>Class Teacher</FieldLabel>
                                                <Select
                                                    name={field.name}
                                                    value={field.value ?? undefined}
                                                    onValueChange={field.onChange}
                                                >
                                                    <SelectTrigger
                                                        id="teacherId-trigger"
                                                        aria-invalid={fieldState.invalid}
                                                    >
                                                        <SelectValue
                                                            placeholder="Select teacher"/>
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {loadingDepartments ? (
                                                            <SelectItem disabled
                                                                        value="loading">
                                                                Loading...
                                                            </SelectItem>
                                                        ) : (
                                                            teachers?.map((t) => (
                                                                <SelectItem key={t.id}
                                                                            value={t.id}>{capitalizeFirstLetter(t.name)}</SelectItem>
                                                            ))
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                                {fieldState.invalid && (
                                                    <FieldError
                                                        id="teacherId-error"
                                                        errors={[fieldState.error]}
                                                        className="form-error"
                                                    />
                                                )}
                                            </Field>
                                        </div>
                                    )}
                                />
                            </div>
                        </FieldSet>
                    </FieldGroup>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                    <Button
                        type="button"
                        variant="outline"
                        className="cursor-pointer"
                        onClick={closeDialog}
                        disabled={isPending}
                    >
                        Cancel
                    </Button>
                    <div className="flex flex-col items-end gap-3">
                        <Button className="cursor-pointer" type="submit" disabled={isPending || !isOnline}>
                            {!isOnline ? (
                                <p className="text-xs text-yellow-600 font-medium">
                                    Network error
                                </p>
                            ) : isPending ? (
                                <>
                                    <CustomLoader className="h-4 w-4"/>
                                    <span className="ml-2">Saving</span>
                                </>
                            ) : (
                                "Save Changes"
                            )}
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    );
}

