"use client";

import React, {useMemo, useRef, useState} from "react";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Separator} from "@/components/ui/separator";
import {useTeacherStore} from "@/lib/store/teacher-store";
import {Controller, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {z} from "zod";
import {editTeacherSchema} from "@/lib/formSchemas";
import {Field, FieldError, FieldLabel} from "@/components/ui/field";
import FileUploader from "@/app/(root)/_components/file-uploader";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getDepartmentSubjects} from "@/lib/actions/db-queries";
import CustomLoader from "@/components/custom-loader";
import {TeacherInfo} from "@/types/utils";
import {toast} from "sonner";
import {removeTeacherImage, updateTeacherData} from "@/lib/actions/user-actions";
import {capitalizeFirstLetter} from "@/lib/utils";
import {MultiSelector} from "@/app/(root)/_components/multi-selector";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.infer<typeof editTeacherSchema>;

function toInputDate(isoOrDate: string) {
    const d = new Date(isoOrDate);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

export type EditTeacherProps = {
    teacher: TeacherInfo;
};

export function EditTeacherDialog({teacher}: EditTeacherProps) {
    const open = useTeacherStore((s) => s.open)
    const closeDialog = useTeacherStore((s) => s.closeDialog)
    // const teacher = useTeacherStore((s) => s.data)
    const [previewUrl, setPreviewUrl] = useState<string>(teacher?.image ?? "");
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const {isOnline} = useNetwork()
    const {activeOrganization} = useOrganization()

    // Access department and setDepartment from store
    // const setDepartment = useDepartmentStore((state) => state.setDepartment)


    const defaultValues = useMemo<FormSchema>(() => {
        return (
            teacher ? {
                name: capitalizeFirstLetter(teacher.name),
                email: teacher.email,
                phone: teacher.phone,
                gender: teacher.gender,
                nida: teacher.nida,
                dateOfBirth: toInputDate(teacher.dateOfBirth),
                address: capitalizeFirstLetter(teacher.address),
                region: capitalizeFirstLetter(teacher.region),
                zipCode: teacher.zipCode,
                image: teacher.image ?? null,
                hireDate: toInputDate(teacher.hireDate),
                departmentId: teacher.department,
                subjectId: teacher.subjects.map(s => s.id),
                status: teacher.status,
            } : {
                name: "",
                email: "",
                phone: "",
                gender: undefined,
                nida: "",
                dateOfBirth: "",
                address: "",
                region: "",
                zipCode: "",
                image: null,
                hireDate: "",
                departmentId: "",
                subjectId: [],
                status: "active",
            }
        )
    }, [teacher])

    const {reset, handleSubmit, control, setValue} = useForm<FormSchema>({
        resolver: zodResolver(editTeacherSchema),
        defaultValues,
    });

    const orgId = activeOrganization?.id
    const {data: departmentSubjects, isLoading: loadingDepartments} = useQuery({
        queryKey: ['departments', orgId, 'subjects'],
        queryFn: getDepartmentSubjects,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const departments = useMemo(() => departmentSubjects ?? [], [departmentSubjects])
    const departmentId = useMemo(() => {
        const deptObj = departments.find(d => d.name === teacher.department)
        return deptObj?.id ?? ""
    }, [departments, teacher.department])
    const selectedDepartment = useWatch({control, name: "departmentId"})

    const subjects = useMemo(() => {
        const originalSubjects = departmentSubjects?.find((d) => d.id === selectedDepartment)?.subjects ?? [];
        return originalSubjects.map(og => ({
            label: capitalizeFirstLetter(og.name),
            value: og.id,
        }))
    }, [departmentSubjects, selectedDepartment])


    const subjectId = useMemo(() => teacher.subjects?.map(s => s.id) ?? [], [teacher.subjects])

    React.useEffect(() => {
        if (open && teacher) {
            const values: FormSchema = {
                name: capitalizeFirstLetter(teacher.name) ?? "",
                email: teacher.email ?? "",
                phone: teacher.phone ?? "",
                gender: teacher.gender ?? undefined,
                nida: teacher.nida ?? "",
                dateOfBirth: toInputDate(teacher.dateOfBirth) ?? "",
                address: capitalizeFirstLetter(teacher.address) ?? "",
                region: capitalizeFirstLetter(teacher.region) ?? "",
                zipCode: teacher.zipCode ?? "",
                image: teacher.image ?? null,
                hireDate: toInputDate(teacher.hireDate) ?? "",
                departmentId,
                subjectId,
                status: teacher.status ?? "",
            };
            reset(values);
            // setDepartment(teacher.department);
            setPreviewUrl(teacher.image ?? "");
        }
    }, [open, teacher, departmentId, subjectId, reset]);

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

    const {mutate: updateTeacherInfo, isPending: updatingTeacherInfo} = useMutation({
        mutationFn: updateTeacherData,
        mutationKey: ["teacher", orgId, teacher.id],
        onSuccess: () => {
            closeDialog();
            toast.success("Teacher profile updated!")
            queryClient.invalidateQueries({queryKey: ["teacher", orgId, id]})
            queryClient.invalidateQueries({queryKey: ["subjects", orgId, id, "teacher-subjects"]})
        },
        onError: (error) => {
            toast.error(error.message || "Failed to update teacher profile.")
        }
    })

    const id = teacher.id
    const onSubmit = (data: FormSchema) => {
        updateTeacherInfo({data, id})
    };


    const {mutate: removeImage, isPending: removingImage} = useMutation({
        mutationFn: removeTeacherImage,
        mutationKey: ["teacher", orgId, id],
        onSuccess: () => {
            closeDialog();
            toast.success("Image removed!")
            queryClient.invalidateQueries({
                queryKey: ["teacher", orgId, id]
            })
        },
        onError: (error) => {
            toast.error(error.message || "Failed to remove image.")
        }
    })

    const handleRemoveImage = () => {
        removeImage(id)
    }

    return (
        <Dialog open={open} onOpenChange={(isOpen) => {
            if (!isOpen) closeDialog();
        }}>
            <DialogContent className="w-[95vw] sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-3xl">Edit Teacher</DialogTitle>
                    <DialogDescription>
                        Update teacher profile information. Changes reflect immediately on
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
                                        <FieldLabel>Full Name</FieldLabel>
                                        <Input
                                            {...field}
                                            placeholder="Dr. Sarah Williams"
                                            disabled={updatingTeacherInfo || removingImage}
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="email"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Email</FieldLabel>
                                        <Input
                                            {...field}
                                            type="email"
                                            disabled={updatingTeacherInfo || removingImage}
                                            placeholder="name@example.com"
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="phone"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Phone</FieldLabel>
                                        <Input
                                            {...field}
                                            placeholder="0712345678"
                                            disabled={updatingTeacherInfo || removingImage}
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
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Gender</FieldLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            disabled={updatingTeacherInfo || removingImage}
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
                                name="nida"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>NIDA</FieldLabel>
                                        <Input
                                            {...field}
                                            placeholder="1234-5678-...."
                                            disabled={updatingTeacherInfo || removingImage}
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="dateOfBirth"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Date of Birth</FieldLabel>
                                        <Input
                                            {...field}
                                            type="date"
                                            disabled={updatingTeacherInfo || removingImage}
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="address"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                                        <FieldLabel>Address</FieldLabel>
                                        <Input
                                            {...field}
                                            placeholder="123 Main St, City"
                                            disabled={updatingTeacherInfo || removingImage}
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="region"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Region</FieldLabel>
                                        <Input
                                            {...field}
                                            placeholder="Enter you region"
                                            disabled={updatingTeacherInfo || removingImage}
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="zipCode"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Zip Code</FieldLabel>
                                        <Input
                                            {...field}
                                            placeholder="Enter your zip code"
                                            disabled={updatingTeacherInfo || removingImage}
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="hireDate"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Hire Date</FieldLabel>
                                        <Input
                                            {...field}
                                            type="date"
                                            disabled={updatingTeacherInfo || removingImage}
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="departmentId"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Department</FieldLabel>
                                        <Select
                                            name={field.name}
                                            value={field.value ?? ""}
                                            disabled={updatingTeacherInfo || removingImage}
                                            onValueChange={(value) => {
                                                field.onChange(value)
                                                setValue("subjectId", "")
                                            }}
                                        >
                                            <SelectTrigger
                                                id="department-id-trigger"
                                                aria-invalid={fieldState.invalid}
                                            >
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
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />
                            <Controller
                                name="subjectId"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Subjects</FieldLabel>
                                        <MultiSelector
                                            value={Array.isArray(field.value) ? field.value : []}
                                            options={subjects}
                                            onChange={(val) => field.onChange(val)}
                                            type="subjects"
                                            disabled={!selectedDepartment || updatingTeacherInfo || removingImage}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="status"
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Status</FieldLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            disabled={updatingTeacherInfo || removingImage}
                                        >
                                            <SelectTrigger aria-invalid={fieldState.invalid}>
                                                <SelectValue placeholder="Select status"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="active">Active</SelectItem>
                                                <SelectItem value="suspended">Suspended</SelectItem>
                                                <SelectItem value="inActive">In-Active</SelectItem>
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
                                control={control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Profile Photo</FieldLabel>
                                        <Input
                                            id="image"
                                            type="file"
                                            disabled={updatingTeacherInfo || removingImage}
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
                                                    setValue("image", null)
                                                    if (fileInputRef.current) {
                                                        fileInputRef.current.value = ""
                                                    }
                                                    if (previewUrl.startsWith("blob:")) {
                                                        URL.revokeObjectURL(previewUrl);
                                                    }
                                                    setPreviewUrl("");
                                                    handleRemoveImage()
                                                }}
                                            />
                                        )}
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
                                disabled={updatingTeacherInfo || removingImage}
                                className="cursor-pointer"
                            >
                                Cancel
                            </Button>
                            <div className="flex flex-col items-end gap-3 pt-4">
                                <Button
                                    type="submit"
                                    disabled={updatingTeacherInfo || removingImage || !isOnline}
                                    className="cursor-pointer"
                                >
                                    {updatingTeacherInfo || removingImage ? (
                                        <>
                                            <CustomLoader className="h-4 w-4"/>
                                            <span className="ml-2">Saving</span>
                                        </>
                                    ) : "Save changes"}
                                </Button>
                                {!isOnline && (
                                    <p className="text-xs text-yellow-600 font-medium">
                                        You must be online to perform this action
                                    </p>
                                )}
                            </div>
                        </div>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}
