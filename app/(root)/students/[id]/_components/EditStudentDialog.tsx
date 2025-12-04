"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import type { StudentProfile } from "./mock-data";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initialValues: StudentProfile;
  onSubmit: (values: StudentProfile) => void;
};

export function EditStudentDialog({ open, onOpenChange, initialValues, onSubmit }: Props) {
  const [values, setValues] = useState<StudentProfile>(initialValues);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) setValues(initialValues);
  }, [open, initialValues]);

  function set<K extends keyof StudentProfile>(key: K, val: StudentProfile[K]) {
    setValues((prev) => ({ ...prev, [key]: val }));
  }

  function validate(v: StudentProfile) {
    const e: Record<string, string> = {};
    if (!v.name.trim()) e.name = "Name is required";
    if (!v.email.trim()) e.email = "Email is required";
    if (!v.admissionNumber.trim()) e.admissionNumber = "Admission number is required";
    if (!v.class.trim()) e.class = "Class is required";
    if (!v.userId.trim()) e.userId = "User ID is required";
    if (!v.dob) e.dob = "Date of birth is required";
    if (!v.enrollmentDate) e.enrollmentDate = "Enrollment date is required";
    if (!v.phone.trim()) e.phone = "Phone is required";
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
      onSubmit(values);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Student</DialogTitle>
          <DialogDescription>Update student profile information. Changes reflect immediately on the page.</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input id="name" value={values.name} onChange={(e) => set("name", e.target.value)} placeholder="Alex Johnson" />
            {errors.name && <p className="text-xs text-rose-600">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="userId">User ID</Label>
            <Input id="userId" value={values.userId} onChange={(e) => set("userId", e.target.value)} placeholder="U-00001" />
            {errors.userId && <p className="text-xs text-rose-600">{errors.userId}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={values.email} onChange={(e) => set("email", e.target.value)} placeholder="name@example.com" />
            {errors.email && <p className="text-xs text-rose-600">{errors.email}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" value={values.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+1 (555) 000-0000" />
            {errors.phone && <p className="text-xs text-rose-600">{errors.phone}</p>}
          </div>

          <div className="space-y-2">
            <Label>Gender</Label>
            <Select value={values.gender} onValueChange={(v) => set("gender", v as StudentProfile["gender"])}>
              <SelectTrigger>
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Female">Female</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dob">Date of Birth</Label>
            <Input id="dob" type="date" value={toInputDate(values.dob)} onChange={(e) => set("dob", e.target.value)} />
            {errors.dob && <p className="text-xs text-rose-600">{errors.dob}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="admissionNumber">Admission Number</Label>
            <Input id="admissionNumber" value={values.admissionNumber} onChange={(e) => set("admissionNumber", e.target.value)} placeholder="ADM-2023-041" />
            {errors.admissionNumber && <p className="text-xs text-rose-600">{errors.admissionNumber}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="class">Class / Grade</Label>
            <Input id="class" value={values.class} onChange={(e) => set("class", e.target.value)} placeholder="Grade 9 – A" />
            {errors.class && <p className="text-xs text-rose-600">{errors.class}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="enrollmentDate">Enrollment Date</Label>
            <Input id="enrollmentDate" type="date" value={toInputDate(values.enrollmentDate)} onChange={(e) => set("enrollmentDate", e.target.value)} />
            {errors.enrollmentDate && <p className="text-xs text-rose-600">{errors.enrollmentDate}</p>}
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={values.status} onValueChange={(v) => set("status", v as StudentProfile["status"]) }>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="expelled">Expelled</SelectItem>
              </SelectContent>
            </Select>
            {errors.status && <p className="text-xs text-rose-600">{errors.status}</p>}
          </div>

          <div className="md:col-span-2 space-y-2">
            <Label htmlFor="image">Profile Image URL</Label>
            <Input id="image" value={values.image} onChange={(e) => set("image", e.target.value)} placeholder="https://..." />
          </div>
        </div>

        <Separator className="my-2" />
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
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
