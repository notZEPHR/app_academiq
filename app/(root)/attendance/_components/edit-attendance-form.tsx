"use client";

import React, {useEffect, useState} from "react";
import {z} from "zod";
import {Controller, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";

import {AttendanceStatus} from "@/types/utils";
import {useAttendanceStore} from "@/lib/store/attendance-store";

import {Button} from "@/components/ui/button";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Dialog, DialogContent, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {Textarea} from "@/components/ui/textarea";
import {RadioGroup, RadioGroupItem} from "@/components/ui/radio-group";
import {Label} from "@/components/ui/label";
import {CheckCircle2, NotebookPen} from "lucide-react";
import {cn} from "@/lib/utils";

import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {editAttendanceSchema} from "@/lib/formSchemas";
import CustomLoader from "@/components/custom-loader";

export type EditAttendanceFormData = z.infer<typeof editAttendanceSchema>;

interface EditAttendanceFormProps {
    classes: string[];
    className?: string;
    initialData?: {
        id: string;
        class: string;
        date: string;
        attendance: Record<string, AttendanceStatus>;
        notes: Record<string, string | null>;
    };
    onCompleteChange?: (isComplete: boolean) => void;
}

/* ---------- Mock / local data (replace with real data later) ---------- */
const classStudents: Record<string, string[]> = {
    "7A": ["Somoye Ligombela", "Nishai Kitwango", "Asha Bundala"],
    "7B": ["George Kazungu", "Folimbopele Shaiza", "Kabuku Mitungi"],
    "7C": ["Chanika Chanua", "Zombi Hajui"],
};
/* --------------------------------------------------------------------- */

export default function EditAttendanceForm({
                                               classes,
                                               className,
                                               initialData,
                                               onCompleteChange,
                                           }: EditAttendanceFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isComplete, setIsComplete] = useState(false);

    // local note dialog state (for editing a single student's note)
    const [noteState, setNoteState] = useState<{ student: string | null; note: string }>({
        student: null,
        note: "",
    });

    // Zustand store for selected class (shared app state)
    const selectedClass = useAttendanceStore((s) => s.attendance);
    const setAttendanceStore = useAttendanceStore((s) => s.setAttendance);

    const defaultValues: EditAttendanceFormData = initialData ? {
        id: initialData.id,
        class: initialData.class,
        attendance: initialData.attendance || {},
        notes: initialData.notes || {},
    } : {
        id: "",
        class: selectedClass || "",
        attendance: {},
        notes: {},
    };

    // form
    const form = useForm<EditAttendanceFormData>({
        resolver: zodResolver(editAttendanceSchema),
        defaultValues,
        mode: "onBlur",
    });

    const {control, handleSubmit, setValue, getValues} = form;

    // Initialize form with initial data
    useEffect(() => {
        if (initialData) {
            setAttendanceStore(initialData.class);
            form.reset({
                id: initialData.id,
                class: initialData.class,
                attendance: initialData.attendance || {},
                notes: initialData.notes || {},
            });
        }
    }, [initialData, form, setAttendanceStore]);

    // When store's selectedClass changes, update the form value
    useEffect(() => {
        if (selectedClass) {
            setValue("class", selectedClass);
            // preset attendance for students of that class if not present
            const students = classStudents[selectedClass] ?? [];
            const currentAttendance = getValues("attendance") ?? {};
            const preset: Record<string, AttendanceStatus> = {};
            students.forEach((s) => {
                preset[s] = (currentAttendance[s] as AttendanceStatus) ?? "present";
            });
            setValue("attendance", {...currentAttendance, ...preset});
        } else {
            setValue("attendance", {});
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedClass, setValue]);

    // helper: when selecting a class in this form, update store and form
    function handleSelectClass(value: string) {
        setAttendanceStore(value);
        setValue("class", value);
        const students = classStudents[value] ?? [];
        const currentAttendance = getValues("attendance") ?? {};
        const preset: Record<string, AttendanceStatus> = {};
        students.forEach((s) => {
            preset[s] = (currentAttendance[s] as AttendanceStatus) ?? "present";
        });
        setValue("attendance", {...currentAttendance, ...preset});
    }

    // helper: mark all students in selected class
    function handleMarkAll(status: AttendanceStatus) {
        const cls = getValues("class") || selectedClass;
        if (!cls) return;
        const students = classStudents[cls] ?? [];
        const attendance = {...(getValues("attendance") ?? {})};
        students.forEach((s) => {
            attendance[s] = status;
            // also update per-controller values so UI stays consistent
            setValue(`attendance.${s}` as any, status);
        });
        setValue("attendance", attendance);
    }

    // Note dialog open
    function openNoteEditor(student: string) {
        const notes = getValues("notes") ?? {};
        setNoteState({student, note: notes[student] ?? ""});
    }

    function closeNoteEditor() {
        setNoteState({student: null, note: ""});
    }

    function saveNote() {
        if (!noteState.student) return;
        const notes = {...(getValues("notes") ?? {})};
        notes[noteState.student] = noteState.note;
        setValue("notes", notes);
        closeNoteEditor();
    }

    async function onSubmit() {
        setIsSubmitting(true);
        try {
            // simulate api call - replace with real fetch/mutation later
            await new Promise((res) => setTimeout(res, 900));
            setIsComplete(true);
            onCompleteChange?.(true);
        } finally {
            setIsSubmitting(false);
        }
    }

    function resetAll() {
        setIsComplete(false);
        onCompleteChange?.(false);
        if (initialData) {
            form.reset({
                id: initialData.id,
                class: initialData.class,
                attendance: initialData.attendance || {},
                notes: initialData.notes || {},
            });
        }
    }

    /* ---------- Render ---------- */
    return (
        <div className={cn("contents", className)}>
            {!isComplete ? (
                <AnimatePresence mode="wait">
                    <MotionDiv initial="hidden" animate="visible" exit="exit" transition={{duration: 0.18}}>
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <FieldGroup>
                                <FieldSet>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-2">
                                            <Controller
                                                control={control}
                                                name="class"
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Class</FieldLabel>
                                                        <Select
                                                            name={field.name}
                                                            value={field.value ?? selectedClass ?? undefined}
                                                            onValueChange={(val) => {
                                                                field.onChange(val);
                                                                handleSelectClass(val);
                                                            }}
                                                        >
                                                            <SelectTrigger id="class-trigger" className="w-full">
                                                                <SelectValue placeholder="Select class"/>
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {classes.map((cls) => (
                                                                    <SelectItem key={cls} value={cls}>
                                                                        {cls}
                                                                    </SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                        {fieldState.invalid &&
                                                            <FieldError id="class-error" errors={[fieldState.error]}/>}
                                                    </Field>
                                                )}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Controller
                                                control={control}
                                                name="attendance"
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Mark all</FieldLabel>
                                                        <Select
                                                            name={field.name}
                                                            onValueChange={(v) => {
                                                                field.onChange(field.value);
                                                                handleMarkAll(v as AttendanceStatus);
                                                            }}
                                                            disabled={!(selectedClass || getValues("class"))}
                                                        >
                                                            <SelectTrigger id="attendance-trigger" className="w-full">
                                                                <SelectValue placeholder="Set all students to..."/>
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="present">Present</SelectItem>
                                                                <SelectItem value="absent">Absent</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                        {fieldState.invalid && <FieldError id="attendance-error"
                                                                                           errors={[fieldState.error]}/>}
                                                    </Field>
                                                )}
                                            />
                                        </div>
                                    </div>

                                    {/* Students list */}
                                    {(selectedClass || getValues("class")) && (
                                        <FieldSet className="flex flex-col gap-2">
                                            <FieldLabel>Students in {selectedClass || getValues("class")}</FieldLabel>

                                            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                                                {(classStudents[selectedClass || getValues("class")] ?? []).map((student) => {
                                                    // current status in form (if available) or default to "present"
                                                    const formAttendance = (getValues("attendance") ?? {})[student] as AttendanceStatus | undefined;
                                                    const status = formAttendance ?? "present";

                                                    return (
                                                        <div
                                                            key={student}
                                                            className="flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <Dialog
                                                                    open={noteState.student === student}
                                                                    onOpenChange={(open) => {
                                                                        if (open) openNoteEditor(student);
                                                                        else closeNoteEditor();
                                                                    }}
                                                                >
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className={cn(
                                                                            "shrink-0",
                                                                            (getValues("notes") ?? {})[student]?.trim() ? "text-green-600 hover:text-green-700" : ""
                                                                        )}
                                                                        onClick={() => openNoteEditor(student)}
                                                                    >
                                                                        <NotebookPen className="h-4 w-4"/>
                                                                        <span className="sr-only">Add note</span>
                                                                    </Button>

                                                                    <DialogContent className="rounded-lg p-6 max-w-md">
                                                                        <DialogHeader>
                                                                            <DialogTitle>Add note
                                                                                for {student}</DialogTitle>
                                                                        </DialogHeader>

                                                                        <Textarea
                                                                            value={noteState.note}
                                                                            onChange={(e) => setNoteState((prev) => ({
                                                                                ...prev,
                                                                                note: e.target.value
                                                                            }))}
                                                                            placeholder="Enter note..."
                                                                            className="min-h-[120px]"
                                                                        />

                                                                        <div className="flex justify-end gap-2 mt-2">
                                                                            <Button variant="outline"
                                                                                    onClick={closeNoteEditor}>
                                                                                Cancel
                                                                            </Button>
                                                                            <Button
                                                                                onClick={() => {
                                                                                    saveNote();
                                                                                }}
                                                                            >
                                                                                Save Note
                                                                            </Button>
                                                                        </div>
                                                                    </DialogContent>
                                                                </Dialog>

                                                                <span
                                                                    className="font-medium w-[145px] leading-tight">{student}</span>
                                                            </div>

                                                            {/* per-student attendance control bound to RHF via Controller */}
                                                            <Controller
                                                                key={student}
                                                                control={control}
                                                                name={`attendance.${student}` as any}
                                                                render={({field}) => (
                                                                    <Field>
                                                                        <RadioGroup
                                                                            value={field.value ?? status}
                                                                            onValueChange={(v) => {
                                                                                field.onChange(v as AttendanceStatus);
                                                                                // keep top-level map in sync as well
                                                                                const attendance = {...(getValues("attendance") ?? {})};
                                                                                attendance[student] = v as AttendanceStatus;
                                                                                setValue("attendance", attendance);
                                                                            }}
                                                                            className="flex flex-wrap items-center gap-4 sm:justify-end"
                                                                        >
                                                                            <div className="flex items-center gap-2">
                                                                                <RadioGroupItem value="present"
                                                                                                id={`${student}-present`}/>
                                                                                <Label htmlFor={`${student}-present`}
                                                                                       className="cursor-pointer">
                                                                                    Present
                                                                                </Label>
                                                                            </div>

                                                                            <div className="flex items-center gap-2">
                                                                                <RadioGroupItem value="absent"
                                                                                                id={`${student}-absent`}/>
                                                                                <Label htmlFor={`${student}-absent`}
                                                                                       className="cursor-pointer">
                                                                                    Absent
                                                                                </Label>
                                                                            </div>
                                                                        </RadioGroup>
                                                                    </Field>
                                                                )}
                                                            />
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </FieldSet>
                                    )}

                                    <div className="flex justify-end">
                                        <Button type="submit"
                                                className="cursor-pointer"
                                                disabled={isSubmitting || !(selectedClass || getValues("class"))}>
                                            {isSubmitting ? (
                                                <>
                                                    <CustomLoader/>&nbsp;Updating...
                                                </>
                                            ) : "Update Attendance"}
                                        </Button>
                                    </div>
                                </FieldSet>
                            </FieldGroup>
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
                    <h2 className="text-2xl font-bold mb-2">Attendance Updated!</h2>
                    <p className="text-muted-foreground mb-6">
                        {`Attendance for class ${selectedClass} has been updated successfully.`}
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Edit Again
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}

