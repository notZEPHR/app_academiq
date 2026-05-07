"use client";

import React, {useMemo, useRef, useState} from "react";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Separator} from "@/components/ui/separator";
import {useStudentStore} from "@/lib/store/student-store";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {z} from "zod";
import {editStudentSchema} from "@/lib/formSchemas";
import {Field, FieldError, FieldLabel} from "@/components/ui/field";
import FileUploader from "@/app/(root)/_components/file-uploader";
import {StudentInfo} from "@/types/utils";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {removeStudentImage, updateStudentData} from "@/lib/actions/user-actions";
import {getAllClasses} from "@/lib/actions/db-queries";
import {capitalizeFirstLetter} from "@/lib/utils";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.infer<typeof editStudentSchema>;

function toInputDate(isoOrDate: string) {
    const d = new Date(isoOrDate);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

export type EditStudentProps = {
    student: StudentInfo;
};

export function EditStudentDialog(student: EditStudentProps) {

    const open = useStudentStore((s) => s.open)
    const closeDialog = useStudentStore((s) => s.closeDialog)
    const [previewUrl, setPreviewUrl] = useState<string>(student.student.image ?? "");
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id
    const {data: allClasses} = useQuery({
        queryKey: ['all-classes', orgId],
        queryFn: getAllClasses,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const defaultValues = useMemo<FormSchema>(() => {
        return (
            student ? {
                name: student.student.name,
                gender: student.student.gender,
                dateOfBirth: toInputDate(student.student.dateOfBirth),
                image: student.student.image ?? null,
                admissionNumber: student.student.admissionNumber,
                class: student.student.class,
                enrollmentDate: toInputDate(student.student.enrollmentDate),
                status: student.student.status,
            } : {
                name: "",
                gender: undefined,
                dateOfBirth: "",
                image: null,
                admissionNumber: "",
                class: "",
                enrollmentDate: "",
                status: "active",
            }
        )
    }, [student])

    const form = useForm<FormSchema>({
        resolver: zodResolver(editStudentSchema),
        defaultValues,
    });

    React.useEffect(() => {
        if (open && student) {
            const values: FormSchema = {
                ...student.student,
                dateOfBirth: toInputDate(student.student.dateOfBirth),
                class: student.student.class,
                enrollmentDate: toInputDate(student.student.enrollmentDate),
            };
            form.reset(values);
            setPreviewUrl(student.student.image ?? "");
        }
    }, [open, student, form]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, onChange: (file: File | null) => void) => {
        const file = e.target.files?.[0]
        if (file) {
            if (previewUrl.startsWith("blob:")) {
                URL.revokeObjectURL(previewUrl);
            }
            onChange(file);
            setPreviewUrl(URL.createObjectURL(file));
        } else {
            onChange(null)
            setPreviewUrl("")
        }
    }

    const queryClient = useQueryClient();
    const {mutate: updateStudentInfo, isPending: updatingStudent} = useMutation({
        mutationFn: updateStudentData,
        onSuccess: () => {
            closeDialog();
            toast.success("Student profile updated!");
            queryClient.invalidateQueries({
                queryKey: ["student", orgId, id],
            })
        },
        onError: (error) => {
            toast.error(error.message || "Failed to update student profile");
        }
    })

    const id = student.student.id;
    const onSubmit = (data: FormSchema) => {
        updateStudentInfo({data, id})
    };

    const {mutate: removeImage, isPending: removingImage} = useMutation({
        mutationFn: removeStudentImage,
        mutationKey: ["[id]", id],
        onError: (error: Error) => {
            toast.error(error.message)
        },
        onSuccess: () => {
            toast.success("Profile photo removed successfully, please save the changes");
            queryClient.invalidateQueries({queryKey: ["student"]})
        }
    })

    const handleRemoveImage = (id: string) => {
        removeImage(id)
    }

    return (
        <Dialog open={open} onOpenChange={closeDialog}>
            <DialogContent className="w-[95vw] sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-3xl">Edit Student</DialogTitle>
                    <DialogDescription>
                        Update student profile information. Changes reflect immediately on
                        the page.
                    </DialogDescription>
                </DialogHeader>

                {/* Scrollable form content for small screens */}
                <div className="max-h-[65vh] overflow-y-auto pr-1">
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Controller
                                name="name"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Full Name</FieldLabel>
                                        <Input
                                            {...field}
                                            placeholder="Alex Johnson"
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="gender"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Gender</FieldLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <SelectTrigger aria-invalid={fieldState.invalid}>
                                                <SelectValue placeholder="Select gender"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="male">Male</SelectItem>
                                                <SelectItem value="female">Female</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="dateOfBirth"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Date of Birth</FieldLabel>
                                        <Input
                                            {...field}
                                            type="date"
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="admissionNumber"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Admission Number</FieldLabel>
                                        <Input
                                            {...field}
                                            placeholder="ADM-2023-041"
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="class"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Class</FieldLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={(value) => field.onChange(value)}
                                        >
                                            <SelectTrigger aria-invalid={fieldState.invalid}>
                                                <SelectValue placeholder="Select class"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {allClasses?.map((cls) => (
                                                    <SelectItem key={cls.id}
                                                                value={cls.name}>{capitalizeFirstLetter(cls.name)}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="enrollmentDate"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Enrollment Date</FieldLabel>
                                        <Input
                                            {...field}
                                            type="date"
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="status"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Status</FieldLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <SelectTrigger aria-invalid={fieldState.invalid}>
                                                <SelectValue placeholder="Select status"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="active">Active</SelectItem>
                                                <SelectItem value="suspended">Suspended</SelectItem>
                                                <SelectItem value="expelled">Expelled</SelectItem>
                                                <SelectItem value="inActive">Inactive</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="image"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Profile Photo</FieldLabel>
                                        <>
                                            <Input
                                                id="image"
                                                type="file"
                                                ref={fileInputRef}
                                                onChange={(e) =>
                                                    handleImageChange(e, field.onChange)
                                                }
                                                aria-invalid={fieldState.invalid}
                                                aria-describedby={
                                                    fieldState.invalid ? "image-error" : undefined
                                                }
                                            />

                                            {previewUrl && (
                                                <FileUploader
                                                    previewUrl={previewUrl}
                                                    onRemove={() => {
                                                        form.setValue("image", null)
                                                        if (fileInputRef.current) {
                                                            fileInputRef.current.value = ""
                                                        }
                                                        if (previewUrl.startsWith("blob:")) {
                                                            URL.revokeObjectURL(previewUrl);
                                                        }
                                                        setPreviewUrl("");
                                                        handleRemoveImage(id)
                                                    }}
                                                />
                                            )}
                                        </>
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
                                disabled={updatingStudent || removingImage}
                                className="cursor-pointer"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={updatingStudent || removingImage || !isOnline}
                                className="cursor-pointer"
                            >
                                {!isOnline ? (
                                    <p className="text-xs text-yellow-600 font-medium">
                                        Network error
                                    </p>
                                ) : updatingStudent ? "Saving..." : "Save changes"}
                            </Button>
                        </div>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}
