"use client";

import React, {useEffect, useState} from "react";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Separator} from "@/components/ui/separator";
import FileUpload from "@/components/file-upload";
import type {TeacherProfile} from "./mock-data";
import {useTeacherStore} from "@/lib/store/teacher-store";
import {useDepartmentStore} from "@/lib/store/department-store";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {z} from "zod";
import {editTeacherSchema} from "@/lib/formSchemas";
import {Field, FieldError, FieldLabel} from "@/components/ui/field";
import {departments, departmentSubjects} from "@/constants/utils";

type FormSchema = z.infer<typeof editTeacherSchema>;

const classes = ["6A", "6B", "6C", "6D", "7A", "7B", "7C", "7D"];

function toInputDate(isoOrDate: string) {
    const d = new Date(isoOrDate);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

export function EditTeacherDialog() {
    const open = useTeacherStore((s) => s.open)
    const closeDialog = useTeacherStore((s) => s.closeDialog)
    const updateTeacher = useTeacherStore((s) => s.updateTeacher)
    const teacher = useTeacherStore((s) => s.data!.teacher)
    const [saving, setSaving] = useState(false);
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>(teacher?.image ?? "");

    // Access department and setDepartment from store
    const selectedDepartment = useDepartmentStore((state) => state.department)
    const setDepartment = useDepartmentStore((state) => state.setDepartment)

    const subjectSelection =
        departmentSubjects.find((d) => d.department === selectedDepartment || teacher?.department)?.subjects ?? [];

    const defaultValues: FormSchema = teacher ? {
        id: teacher.id,
        userId: teacher.userId,
        name: teacher.name,
        email: teacher.email,
        phone: teacher.phone,
        gender: teacher.gender,
        nida: teacher.nida,
        dob: toInputDate(teacher.dob),
        address: teacher.address,
        image: teacher.image ?? "",
        resume: teacher.resume,
        hireDate: toInputDate(teacher.hireDate),
        department: teacher.department,
        headOf: teacher.headOf,
        subject: teacher.subject,
        status: teacher.status,
    } : {
        id: "",
        userId: "",
        name: "",
        email: "",
        phone: "",
        gender: "Male",
        nida: "",
        dob: "",
        address: "",
        image: "",
        resume: "",
        hireDate: "",
        department: "",
        headOf: "",
        subject: "",
        status: "active",
    };

    const form = useForm<FormSchema>({
        resolver: zodResolver(editTeacherSchema),
        defaultValues,
    });

    useEffect(() => {
        if (open && teacher) {
            const values: FormSchema = {
                id: teacher.id,
                userId: teacher.userId,
                name: teacher.name,
                email: teacher.email,
                phone: teacher.phone,
                gender: teacher.gender,
                nida: teacher.nida,
                dob: toInputDate(teacher.dob),
                address: teacher.address,
                image: teacher.image ?? "",
                resume: teacher.resume,
                hireDate: toInputDate(teacher.hireDate),
                department: teacher.department,
                headOf: teacher.headOf,
                subject: teacher.subject,
                status: teacher.status,
            };
            form.reset(values);
            setDepartment(teacher.department);
            setUploadedFile(null);
            setPreviewUrl(teacher.image ?? "");
        }
    }, [open, teacher, form, setDepartment]);

    // Update subject selection when department changes
    useEffect(() => {
        const dept = form.watch("department");
        if (dept) {
            setDepartment(dept);
        }
    }, [form.watch("department"), setDepartment]);

    const onSubmit = async (data: FormSchema) => {
        setSaving(true);
        try {
            // Convert date strings back to ISO format for storage
            const updatedTeacher: TeacherProfile = {
                ...data,
                dob: new Date(data.dob).toISOString().split('T')[0],
                hireDate: new Date(data.hireDate).toISOString().split('T')[0],
            };
            await new Promise((r) => setTimeout(r, 300));
            updateTeacher(updatedTeacher);
            closeDialog();
        } finally {
            setSaving(false);
        }
    };

    const currentSubjectSelection =
        departmentSubjects.find((d) => d.department === form.watch("department"))?.subjects ?? [];

    return (
        <Dialog open={open} onOpenChange={closeDialog}>
            <DialogContent className="w-[95vw] sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Teacher</DialogTitle>
                    <DialogDescription>
                        Update teacher profile information. Changes reflect immediately on
                        the page.
                    </DialogDescription>
                </DialogHeader>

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
                                            placeholder="Dr. Sarah Williams"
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
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Email</FieldLabel>
                                        <Input
                                            {...field}
                                            type="email"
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
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Phone</FieldLabel>
                                        <Input
                                            {...field}
                                            placeholder="+1 (555) 123-4567"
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
                                                <SelectItem value="Male">Male</SelectItem>
                                                <SelectItem value="Female">Female</SelectItem>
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
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>NIDA</FieldLabel>
                                        <Input
                                            {...field}
                                            placeholder="1234-5678-...."
                                            aria-invalid={fieldState.invalid}
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} className="text-xs"/>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="dob"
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
                                name="address"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                                        <FieldLabel>Address</FieldLabel>
                                        <Input
                                            {...field}
                                            placeholder="123 Main St, City"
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
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Hire Date</FieldLabel>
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
                                name="headOf"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Class</FieldLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <SelectTrigger aria-invalid={fieldState.invalid}>
                                                <SelectValue placeholder="Select class"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {classes.map((cls) => (
                                                    <SelectItem key={cls} value={cls}>{cls}</SelectItem>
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
                                name="department"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Department</FieldLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={(value) => {
                                                field.onChange(value);
                                                setDepartment(value);
                                            }}
                                        >
                                            <SelectTrigger aria-invalid={fieldState.invalid}>
                                                <SelectValue placeholder="Select department"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {departments.map((d) => (
                                                    <SelectItem key={d} value={d}>
                                                        {d.charAt(0).toUpperCase() + d.slice(1)}
                                                    </SelectItem>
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
                                name="subject"
                                control={form.control}
                                render={({field, fieldState}) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel>Subject</FieldLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            disabled={!form.watch("department")}
                                        >
                                            <SelectTrigger aria-invalid={fieldState.invalid}>
                                                <SelectValue placeholder="Select subject"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {currentSubjectSelection.map((subject) => (
                                                    <SelectItem key={subject} value={subject}>{subject}</SelectItem>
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
                                    <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                                        <FieldLabel>Profile Photo</FieldLabel>
                                        <Input
                                            {...field}
                                            placeholder="https://..."
                                            onChange={(e) => {
                                                field.onChange(e.target.value);
                                                setPreviewUrl(e.target.value);
                                            }}
                                            aria-invalid={fieldState.invalid}
                                        />
                                        <div className="mt-2">
                                            <FileUpload
                                                className="w-full h-30 sm:h-28 rounded-md border"
                                                acceptedFileTypes={["image/png", "image/jpeg", "image/webp"]}
                                                maxFileSize={5 * 1024 * 1024}
                                                currentFile={uploadedFile}
                                                previewUrl={previewUrl}
                                                onFileRemove={() => {
                                                    setUploadedFile(null);
                                                    field.onChange("");
                                                    setPreviewUrl("");
                                                }}
                                                onUploadSuccess={(file) => {
                                                    setUploadedFile(file);
                                                    const localUrl = URL.createObjectURL(file);
                                                    setPreviewUrl(localUrl);
                                                    field.onChange(localUrl);
                                                }}
                                                onUploadError={() => {
                                                    // Error handling is done by FileUpload component
                                                }}
                                                validateFile={(file) => {
                                                    if (!file.type.startsWith("image/")) {
                                                        return {
                                                            code: "invalid_type",
                                                            message: "Please select an image file",
                                                        };
                                                    }
                                                    return null;
                                                }}
                                            />
                                        </div>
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
                                disabled={saving}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={saving}>
                                {saving ? "Saving..." : "Save changes"}
                            </Button>
                        </div>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}
