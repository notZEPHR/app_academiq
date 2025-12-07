"use client";

import React, {useEffect, useState} from "react";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Separator} from "@/components/ui/separator";
import type {StudentProfile} from "./mock-data";
import FileUpload from "@/components/file-upload";
import {useStudentStore} from "@/lib/store/student-store";
import {useClassStore} from "@/lib/store/class-store";

export function EditStudentDialog() {
    const open = useStudentStore((s) => s.open)
    const closeDialog = useStudentStore((s) => s.closeDialog)
    const updateStudent = useStudentStore((s) => s.updateStudent)
    const student = useStudentStore((s) => s.data!.student)
    const [values, setValues] = useState<StudentProfile>(student);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>(
        student.image ?? ""
    );

    const setClass = useClassStore((state) => state.setClass);

    useEffect(() => {
        if (open) {
            setValues(student);
            setUploadedFile(null);
            setPreviewUrl(student.image ?? "");
            setErrors({});
        }
    }, [open, student]);

    function set<K extends keyof StudentProfile>(key: K, val: StudentProfile[K]) {
        setValues((prev) => ({...prev, [key]: val}));
    }

    function validate(v: StudentProfile) {
        const e: Record<string, string> = {};
        if (!v.name.trim()) e.name = "Name is required";
        if (!v.admissionNumber.trim())
            e.admissionNumber = "Admission number is required";
        if (!v.class.trim()) e.class = "Class is required";
        if (!v.userId.trim()) e.userId = "User ID is required";
        if (!v.dob) e.dob = "Date of birth is required";
        if (!v.enrollmentDate) e.enrollmentDate = "Enrollment date is required";
        if (!v.status) e.status = "Status is required";
        return e;
    }

    async function handleSave() {
        const e = validate(values);
        setErrors(e);
        if (Object.keys(e).length) return;
        setSaving(true);
        try {
            // Simulate async save; in real app call API
            await new Promise((r) => setTimeout(r, 300));
            updateStudent(values)
            closeDialog()
        } finally {
            setSaving(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={closeDialog}>
            <DialogContent className="w-[95vw] sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Student</DialogTitle>
                    <DialogDescription>
                        Update student profile information. Changes reflect immediately on
                        the page.
                    </DialogDescription>
                </DialogHeader>

                {/* Scrollable form content for small screens */}
                <div className="max-h-[65vh] overflow-y-auto pr-1">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                value={values.name}
                                onChange={(e) => set("name", e.target.value)}
                                placeholder="Alex Johnson"
                            />
                            {errors.name && (
                                <p className="text-xs text-rose-600">{errors.name}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label>Gender</Label>
                            <Select
                                value={values.gender}
                                onValueChange={(v) =>
                                    set("gender", v as StudentProfile["gender"])
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select gender"/>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Male">Male</SelectItem>
                                    <SelectItem value="Female">Female</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="dob">Date of Birth</Label>
                            <Input
                                id="dob"
                                type="date"
                                value={toInputDate(values.dob)}
                                onChange={(e) => set("dob", e.target.value)}
                            />
                            {errors.dob && (
                                <p className="text-xs text-rose-600">{errors.dob}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="admissionNumber">Admission Number</Label>
                            <Input
                                id="admissionNumber"
                                value={values.admissionNumber}
                                onChange={(e) => set("admissionNumber", e.target.value)}
                                placeholder="ADM-2023-041"
                            />
                            {errors.admissionNumber && (
                                <p className="text-xs text-rose-600">
                                    {errors.admissionNumber}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="class">Class</Label>
                            <Select
                                value={values.class}
                                onValueChange={(v) =>
                                    set("class", v as StudentProfile["class"])
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select class"/>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="7A">7A</SelectItem>
                                    <SelectItem value="6C">6C</SelectItem>
                                    <SelectItem value="5B">5B</SelectItem>
                                    <SelectItem value="7C">7C</SelectItem>
                                    <SelectItem value="5A">5A</SelectItem>
                                    <SelectItem value="7D">7D</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.class && (
                                <p className="text-xs text-rose-600">{errors.class}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="enrollmentDate">Enrollment Date</Label>
                            <Input
                                id="enrollmentDate"
                                type="date"
                                value={toInputDate(values.enrollmentDate)}
                                onChange={(e) => set("enrollmentDate", e.target.value)}
                            />
                            {errors.enrollmentDate && (
                                <p className="text-xs text-rose-600">{errors.enrollmentDate}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label>Status</Label>
                            <Select
                                value={values.status}
                                onValueChange={(v) =>
                                    set("status", v as StudentProfile["status"])
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status"/>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="suspended">Suspended</SelectItem>
                                    <SelectItem value="expelled">Expelled</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.status && (
                                <p className="text-xs text-rose-600">{errors.status}</p>
                            )}
                        </div>

                        <div className="md:col-span-2 space-y-2">
                            <Label htmlFor="image">Profile Photo</Label>
                            {/* Optional: allow manual URL entry as fallback */}
                            <Input
                                id="image"
                                value={values.image}
                                onChange={(e) => {
                                    set("image", e.target.value);
                                    setPreviewUrl(e.target.value);
                                }}
                                placeholder="https://..."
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
                                        set("image", "");
                                        setPreviewUrl("");
                                    }}
                                    onUploadSuccess={(file) => {
                                        setUploadedFile(file);
                                        const localUrl = URL.createObjectURL(file);
                                        setPreviewUrl(localUrl);
                                        set("image", localUrl);
                                    }}
                                    onUploadError={(err) => {
                                        setErrors((prev) => ({
                                            ...prev,
                                            image: err.message || "Upload failed",
                                        }));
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
                                {errors.image && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.image}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <Separator className="my-2"/>
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button
                        variant="outline"
                        onClick={closeDialog}
                        disabled={saving}
                    >
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={saving}>
                        {saving ? "Saving..." : "Save changes"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

function toInputDate(isoOrDate: string) {
    // Ensure YYYY-MM-DD for input[type=date]
    const d = new Date(isoOrDate);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}
