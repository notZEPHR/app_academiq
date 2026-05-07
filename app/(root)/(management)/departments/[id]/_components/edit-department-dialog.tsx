"use client";

import React, {useMemo} from "react";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Separator} from "@/components/ui/separator";
import {useDepartmentStore} from "@/lib/store/department-store";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {z} from "zod";
import {editDepartmentSchema} from "@/lib/formSchemas";
import {Field, FieldError, FieldLabel} from "@/components/ui/field";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getDepartmentById, getDepartmentTeachers} from "@/lib/actions/db-queries";
import CustomLoader from "@/components/custom-loader";
import {toast} from "sonner";
import {capitalizeFirstLetter} from "@/lib/utils";
import {updateDepartmentData} from "@/lib/actions/user-actions";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.infer<typeof editDepartmentSchema>;

export function EditDepartmentDialog({id}: { id: string }) {
    const open = useDepartmentStore((s) => s.open)
    const closeDialog = useDepartmentStore((s) => s.closeDialog)
    const {isOnline} = useNetwork()
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id
    
    const {data = []} = useQuery({
        queryKey: ['departments', orgId, id],
        queryFn: () => getDepartmentById(id),
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const department = data[0]

    const defaultValues = useMemo<FormSchema>(() => {
        return (
            department ? {
                id: department.id,
                name: capitalizeFirstLetter(department.name),
                head: department.head?.id ?? "",
            } : {
                id: "",
                name: "",
                head: "",
            }
        )
    }, [department])

    const {reset, handleSubmit, control} = useForm<FormSchema>({
        resolver: zodResolver(editDepartmentSchema),
        defaultValues,
    });

    const {data: departmentsTeachers = [], isLoading: loadingDepartments} = useQuery({
        queryKey: ['departments', orgId, 'teachers'],
        queryFn: getDepartmentTeachers,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const teachers = departmentsTeachers
        .filter((t) => t.id === department?.id)
        .flatMap((t) => (
            t.teachers.map((teacher) => ({
                id: teacher.id,
                name: teacher.name,
            }))
        ))

    React.useEffect(() => {
        if (open && department) {
            const values: FormSchema = {
                id: department.id,
                name: capitalizeFirstLetter(department.name),
                head: department.head?.id ?? "",
            };
            reset(values);
        }
    }, [open, department, reset]);

    const queryClient = useQueryClient();
    const {mutate: updateDepartmentInfo, isPending: updatingDepartmentInfo} = useMutation({
        mutationFn: updateDepartmentData,
        mutationKey: ["departments", orgId, department?.id],
        onSuccess: () => {
            closeDialog();
            toast.success("Department updated!")
            queryClient.invalidateQueries({
                queryKey: ["departments", orgId, id]
            })
        },
        onError: (error) => {
            toast.error(error.message || "Failed to update department.")
        }
    })

    const onSubmit = (data: FormSchema) => {
        updateDepartmentInfo(data)
    };

    return (
        <Dialog open={open} onOpenChange={(isOpen) => {
            if (!isOpen) closeDialog();
        }}>
            <DialogContent className="w-[95vw] sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-3xl">Edit Department</DialogTitle>
                    <DialogDescription>
                        Update department information. Changes reflect immediately on
                        the page.
                    </DialogDescription>
                </DialogHeader>

                <div className="max-h-[65vh] overflow-y-auto pr-1">
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Controller
                                name="name"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Department Name</FieldLabel>
                                        <Input
                                            {...field}
                                            placeholder="Science"
                                            disabled={updatingDepartmentInfo}
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="head"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Department Head</FieldLabel>
                                        <Select
                                            value={field.value ?? ""}
                                            onValueChange={field.onChange}
                                            disabled={updatingDepartmentInfo}
                                        >
                                            <SelectTrigger aria-invalid={fieldState.invalid}>
                                                <SelectValue placeholder="Select department head"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {loadingDepartments ? (
                                                    <SelectItem disabled value="loading">
                                                        Loading...
                                                    </SelectItem>
                                                ) : teachers.length === 0 ? (
                                                    <SelectItem disabled value="none">
                                                        No teachers found.
                                                    </SelectItem>
                                                ) : (
                                                    teachers.map((t) => (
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
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />
                        </div>

                        <Separator className="my-4"/>
                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={closeDialog}
                                disabled={updatingDepartmentInfo}
                                className="cursor-pointer"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={updatingDepartmentInfo || !isOnline}
                                className="cursor-pointer"
                            >
                                {!isOnline ? (
                                    <p className="text-xs text-yellow-600 font-medium">
                                        Network error
                                    </p>
                                ) : updatingDepartmentInfo ? (
                                    <>
                                        <CustomLoader className="h-4 w-4"/>
                                        &nbsp;Saving...
                                    </>
                                ) : "Save changes"}
                            </Button>
                        </div>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}
