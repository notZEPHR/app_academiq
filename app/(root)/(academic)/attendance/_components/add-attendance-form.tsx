"use client";

import {useEffect, useMemo, useState} from "react";
import {z} from "zod";
import {Controller, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";

import {AttendanceStatus, NoteType} from "@/types/utils";

import {Button} from "@/components/ui/button";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger} from "@/components/ui/dialog";
import {Textarea} from "@/components/ui/textarea";
import {RadioGroup, RadioGroupItem} from "@/components/ui/radio-group";
import {Label} from "@/components/ui/label";
import {CheckCircle2, NotebookPen} from "lucide-react";
import {capitalizeFirstLetter, cn} from "@/lib/utils";

import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {addAttendanceSchema} from "@/lib/formSchemas";
import CustomLoader from "@/components/custom-loader";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getAllClasses, getClassStudents} from "@/lib/actions/db-queries";
import {toast} from "sonner";
import {markAttendance} from "@/lib/actions/user-actions";
import {AttendanceNamesSkeleton} from "@/components/global-skeletons";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

export type AttendanceFormData = z.infer<typeof addAttendanceSchema>;

interface AttendanceFormProps {
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

const defaultValues: AttendanceFormData = {
    classId: "",
    attendance: {},
    notes: {},
};

export default function AddAttendanceForm({className, onCompleteChange}: AttendanceFormProps) {
    const {activeOrganization} = useOrganization()
    const {isOnline} = useNetwork()
    const [isComplete, setIsComplete] = useState(false);
    const [noteState, setNoteState] = useState<{
        student: string | null;
        note: string
        type: NoteType
    }>({
        student: null,
        note: "",
        type: "neutral"
    });

    // form
    const {control, handleSubmit, setValue, getValues} = useForm<AttendanceFormData>({
        resolver: zodResolver(addAttendanceSchema),
        defaultValues,
        mode: "onBlur",
    });

    const queryClient = useQueryClient()

    const orgId = activeOrganization?.id

    const {data: allClasses, isLoading: loadingClasses} = useQuery({
        queryKey: ['all-classes', orgId],
        queryFn: getAllClasses,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const classes = allClasses ?? []

    const selectedClass = useWatch({control, name: "classId"});
    const selectedClassName = classes.find((cls) => cls.id === selectedClass)?.name ?? "";

    const {data: allClassStudents, isLoading: loadingClassStudents} = useQuery({
        queryKey: ['all-classes', 'class-students', selectedClass],
        queryFn: () => getClassStudents(selectedClass),
        enabled: !!selectedClass && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const allStudents = allClassStudents ?? []

    const classValues = allStudents.find((s) => s.id === selectedClass)
    const students = useMemo(() => {
        return classValues?.students ?? []
    }, [classValues])

    const {mutate, isPending} = useMutation({
        mutationFn: markAttendance,
        mutationKey: ['mark-attendance'],
        onSuccess: () => {
            setIsComplete(true);
            onCompleteChange?.(true);
            toast.success("Attendance marked successfully!");
            queryClient.invalidateQueries({
                queryKey: ['class-attendance']
            })
        },
        onError: (error) => {
            console.error("Error marking attendance:", error);
            toast.error("Failed to mark attendance. Please try again.");
        },
    })

    // When store's selectedClass changes (maybe from other UI), update the form value
    useEffect(() => {
        if (!selectedClass) {
            setValue("attendance", {})
            return
        }

        const currentAttendance = getValues("attendance") ?? {};
        const preset: Record<string, AttendanceStatus> = {};

        students.forEach((s) => {
            preset[s.id] = (currentAttendance[s.id] as AttendanceStatus) ?? "present";
        });

        setValue("attendance", {...currentAttendance, ...preset})

    }, [selectedClass, students, getValues, setValue]);

    // Mark all students in the selected class as present/absent
    const handleMarkAll = (status: AttendanceStatus) => {
        if (!selectedClass) return;

        const currentAttendance = {...(getValues("attendance") ?? {})};
        students.forEach((s) => {
            currentAttendance[s.id] = status;
            setValue(`attendance.${s.id}` as any, status)
        });
        setValue("attendance", currentAttendance)
    };

    // Note dialog open
    const openNoteEditor = (student: string) => {
        const notes = getValues("notes") ?? {};
        const existing = notes[student];
        setNoteState({
            student,
            note: existing?.note ?? "",
            type: existing?.type ?? "neutral",
        });
    }

    const closeNoteEditor = () => setNoteState({student: null, note: "", type: "neutral"});

    const saveNote = () => {
        if (!noteState.student) return;
        const notes = {...(getValues("notes") ?? {})};
        notes[noteState.student] = {
            note: noteState.note,
            type: noteState.type,
        };
        setValue("notes", notes);
        closeNoteEditor();
    }

    const onSubmit = (data: AttendanceFormData) => {
        const newAttendance = {
            classId: data.classId,
            attendanceData: Object.entries(data.attendance).map(([studentId, attendance]) => ({
                studentId,
                attendance,
                note: data.notes?.[studentId] ?? null,
            }))
        }
        mutate(newAttendance)
    }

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
                                                name="classId"
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Class</FieldLabel>
                                                        <Select
                                                            name={field.name}
                                                            value={field.value ?? ""}
                                                            onValueChange={(val) => {
                                                                field.onChange(val);
                                                            }}
                                                            disabled={isPending}
                                                        >
                                                            <SelectTrigger id="class-trigger" className="w-full">
                                                                <SelectValue placeholder="Select class"/>
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {loadingClasses ? (
                                                                    <SelectItem value="loading">
                                                                        Loading...
                                                                    </SelectItem>
                                                                ) : (
                                                                    classes.map((cls) => (
                                                                        <SelectItem key={cls.id} value={cls.id}>
                                                                            {capitalizeFirstLetter(cls.name)}
                                                                        </SelectItem>
                                                                    ))
                                                                )}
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
                                                name="attendance" // top-level attendance map (we still use per-student controllers below)
                                                render={({field, fieldState}) => (
                                                    <Field data-invalid={fieldState.invalid}>
                                                        <FieldLabel>Mark all</FieldLabel>
                                                        <Select
                                                            name={field.name}
                                                            onValueChange={(v) => handleMarkAll(v as AttendanceStatus)}
                                                            disabled={!selectedClass || isPending}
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
                                    {selectedClass && (
                                        <FieldSet className="flex flex-col gap-2">
                                            <FieldLabel>Students
                                                in {capitalizeFirstLetter(selectedClassName)}</FieldLabel>

                                            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                                                {loadingClassStudents ? (
                                                    <AttendanceNamesSkeleton/>
                                                ) : (
                                                    students.map((s) => {
                                                        const formAttendance = (getValues("attendance") ?? {})[s.id] as AttendanceStatus | undefined;
                                                        const status = formAttendance ?? "present";

                                                        return (
                                                            <div
                                                                key={s.id}
                                                                className="flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between"
                                                            >
                                                                <div className="flex items-center gap-2">
                                                                    <Dialog
                                                                        open={noteState.student === s.id}
                                                                        onOpenChange={(open) => {
                                                                            if (open) openNoteEditor(s.id);
                                                                            else closeNoteEditor();
                                                                        }}
                                                                    >
                                                                        <DialogTrigger asChild>
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                className={cn(
                                                                                    "shrink-0",
                                                                                    (getValues("notes") ?? {})[s.id]?.note.trim() ? "text-green-600 hover:text-green-700" : ""
                                                                                )}
                                                                                disabled={isPending}
                                                                            >
                                                                                <NotebookPen className="h-4 w-4"/>
                                                                                <span
                                                                                    className="sr-only">Add note</span>
                                                                            </Button>
                                                                        </DialogTrigger>

                                                                        <DialogContent
                                                                            className="rounded-lg p-6 max-w-md">
                                                                            <DialogHeader>
                                                                                <DialogTitle>Add note
                                                                                    for {capitalizeFirstLetter(s.name)}</DialogTitle>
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

                                                                            <div
                                                                                className="flex justify-between gap-5 mt-2">
                                                                                <Select
                                                                                    value={noteState.type}
                                                                                    onValueChange={(val) =>
                                                                                        setNoteState(prev => ({
                                                                                            ...prev,
                                                                                            type: val as "positive" | "neutral" | "warning"
                                                                                        }))
                                                                                    }
                                                                                >
                                                                                    <SelectTrigger
                                                                                        id="attendance-trigger"
                                                                                        className="w-fit">
                                                                                        <SelectValue
                                                                                            placeholder="Note type"/>
                                                                                    </SelectTrigger>
                                                                                    <SelectContent>
                                                                                        <SelectItem
                                                                                            value="positive">Positive</SelectItem>
                                                                                        <SelectItem
                                                                                            value="neutral">Neutral</SelectItem>
                                                                                        <SelectItem
                                                                                            value="warning">Warning</SelectItem>
                                                                                    </SelectContent>
                                                                                </Select>

                                                                                <div
                                                                                    className="flex justify-end gap-2">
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
                                                                            </div>
                                                                        </DialogContent>
                                                                    </Dialog>

                                                                    <span
                                                                        className="font-medium w-fit truncate leading-tight">{capitalizeFirstLetter(s.name)}</span>
                                                                </div>

                                                                {/* per-student attendance control bound to RHF via Controller */}
                                                                <Controller
                                                                    key={s.id}
                                                                    control={control}
                                                                    name={`attendance.${s.id}`}
                                                                    render={({field}) => (
                                                                        <Field>
                                                                            <RadioGroup
                                                                                value={field.value ?? status}
                                                                                onValueChange={(v) => {
                                                                                    field.onChange(v as AttendanceStatus);
                                                                                    const attendance = {...(getValues("attendance") ?? {})};
                                                                                    attendance[s.id] = v as AttendanceStatus;
                                                                                    setValue("attendance", attendance);
                                                                                }}
                                                                                className="flex flex-wrap items-center gap-4 sm:justify-end"
                                                                                disabled={isPending}
                                                                            >
                                                                                <div
                                                                                    className="flex items-center gap-2">
                                                                                    <RadioGroupItem value="present"
                                                                                                    id={`${s.id}-present`}/>
                                                                                    <Label htmlFor={`${s.id}-present`}
                                                                                           className="cursor-pointer">
                                                                                        Present
                                                                                    </Label>
                                                                                </div>

                                                                                <div
                                                                                    className="flex items-center gap-2">
                                                                                    <RadioGroupItem value="absent"
                                                                                                    id={`${s.id}-absent`}/>
                                                                                    <Label htmlFor={`${s.id}-absent`}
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
                                                    })
                                                )}
                                            </div>
                                        </FieldSet>
                                    )}

                                    <div className="flex flex-col items-end gap-3 pt-4">
                                        <Button type="submit"
                                                className="cursor-pointer"
                                                disabled={isPending || !selectedClass || !isOnline}>
                                            {isPending ? (
                                                <>
                                                    <CustomLoader/>&nbsp;Saving...
                                                </>
                                            ) : "Save Attendance"}
                                        </Button>
                                        {!isOnline && (
                                            <p className="text-xs text-yellow-600 font-medium">
                                                You must be online to perform this action
                                            </p>
                                        )}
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
                    <h2 className="text-2xl font-bold mb-2">Attendance Saved!</h2>
                    <p className="text-muted-foreground mb-6">
                        {`Attendance for class ${selectedClassName} has been saved successfully.`}
                    </p>
                </MotionDiv>
            )}
        </div>
    );
}
