"use client";

import React, {useEffect, useState} from "react";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Separator} from "@/components/ui/separator";
import type {StudentProfile} from "./mock-data";
import FileUpload from "@/components/file-upload";
import {useStudentStore} from "@/lib/store/student-store";
import {useClassStore} from "@/lib/store/class-store";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {z} from "zod";
import {editStudentSchema} from "@/lib/formSchemas";
import {Field, FieldError, FieldLabel} from "@/components/ui/field";

type FormSchema = z.infer<typeof editStudentSchema>;

const classes = ["6A", "6B", "6C", "6D", "7A", "7B", "7C", "7D"];

function toInputDate(isoOrDate: string) {
    // Ensure YYYY-MM-DD for input[type=date]
    const d = new Date(isoOrDate);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

export function EditStudentDialog() {
    const open = useStudentStore((s) => s.open)
    const closeDialog = useStudentStore((s) => s.closeDialog)
    const updateStudent = useStudentStore((s) => s.updateStudent)
    const student = useStudentStore((s) => s.data!.student)
    const [saving, setSaving] = useState(false);
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>(student?.image ?? "");

    const setClass = useClassStore((state) => state.setClass);

    const defaultValues: FormSchema = student ? {
        id: student.id,
        userId: student.userId,
        name: student.name,
        gender: student.gender,
        dob: toInputDate(student.dob),
        image: student.image ?? "",
        admissionNumber: student.admissionNumber,
        class: student.class,
        enrollmentDate: toInputDate(student.enrollmentDate),
        status: student.status,
    } : {
        id: "",
        userId: "",
        name: "",
        gender: "Male",
        dob: "",
        image: "",
        admissionNumber: "",
        class: "",
        enrollmentDate: "",
        status: "active",
    };

    const form = useForm<FormSchema>({
        resolver: zodResolver(editStudentSchema),
        defaultValues,
    });

    useEffect(() => {
        if (open && student) {
            const values: FormSchema = {
                id: student.id,
                userId: student.userId,
                name: student.name,
                gender: student.gender,
                dob: toInputDate(student.dob),
                image: student.image ?? "",
                admissionNumber: student.admissionNumber,
                class: student.class,
                enrollmentDate: toInputDate(student.enrollmentDate),
                status: student.status,
            };
            form.reset(values);
            setUploadedFile(null);
            setPreviewUrl(student.image ?? "");
        }
    }, [open, student, form]);

    const onSubmit = async (data: FormSchema) => {
        setSaving(true);
        try {
            // Convert date strings back to ISO format for storage
            const updatedStudent: StudentProfile = {
                ...data,
                dob: new Date(data.dob).toISOString().split('T')[0],
                enrollmentDate: new Date(data.enrollmentDate).toISOString().split('T')[0],
            };
            await new Promise((r) => setTimeout(r, 300));
            updateStudent(updatedStudent);
            closeDialog();
        } finally {
            setSaving(false);
        }
    };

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
                                            onValueChange={(value) => {
                                                field.onChange(value);
                                                setClass(value);
                                            }}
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
