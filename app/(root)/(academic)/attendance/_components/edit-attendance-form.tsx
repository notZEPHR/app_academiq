"use client";

import {useMemo, useState} from "react";
import {z} from "zod";
import {Controller, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";

import {AttendanceStatus, NoteType} from "@/types/utils";

import {Button} from "@/components/ui/button";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {CheckCircle2} from "lucide-react";
import {capitalizeFirstLetter, cn} from "@/lib/utils";

import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {editAttendanceSchema} from "@/lib/formSchemas";
import CustomLoader from "@/components/custom-loader";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {updateAttendance} from "@/lib/actions/user-actions";
import {Textarea} from "@/components/ui/textarea";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

export type EditAttendanceFormData = z.infer<typeof editAttendanceSchema>;

type AttendanceRow = {
    id: string
    date: string
    classname: string
    studentId: string
    studentName: string
    status: AttendanceStatus
    note: {
        id: string
        text: string
        type: string
        teacher: string
    }
}

interface EditAttendanceFormProps {
    classId: string;
    className?: string;
    initialData?: AttendanceRow;
    onCompleteChange?: (isComplete: boolean) => void;
}

export default function EditAttendanceForm({
                                               classId,
                                               initialData,
                                               className,
                                               onCompleteChange
                                           }: EditAttendanceFormProps) {
    const [isComplete, setIsComplete] = useState(false);
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const defaultValues: EditAttendanceFormData = useMemo(() => {
        return {
            attendance: (initialData?.status ?? "") as AttendanceStatus | "",
            notes: initialData?.note?.text ?? "",
            type: initialData?.note?.type ?? "",
        };
    }, [initialData?.note?.text, initialData?.note?.type, initialData?.status]);

    // form
    const {control, handleSubmit, reset} = useForm<EditAttendanceFormData>({
        resolver: zodResolver(editAttendanceSchema),
        defaultValues,
        mode: "onBlur",
    });

    const queryClient = useQueryClient()

    const orgId = activeOrganization?.id

    const {mutate, isPending} = useMutation({
        mutationFn: updateAttendance,
        mutationKey: ['update-attendance'],
        onSuccess: () => {
            setIsComplete(true);
            onCompleteChange?.(true);
            toast.success("Attendance updated successfully!");
            queryClient.invalidateQueries({queryKey: ['class-attendance', orgId, classId, initialData?.date]})
        },
        onError: (error) => {
            console.error("Error updating attendance:", error);
            toast.error("Failed to update attendance. Please try again.");
        },
    })

    const onSubmit = (data: EditAttendanceFormData) => {
        if (!initialData?.studentId) {
            toast.error("Missing student information for this attendance record.");
            return;
        }

        const noteText = (data.notes ?? "").trim();
        const noteType = (data.type ?? "") as NoteType;

        const editedAttendance = {
            classId,
            sessionDate: initialData.date,
            attendanceSessionId: initialData.id,
            attendanceData: [
                {
                    studentId: initialData.studentId,
                    attendance: data.attendance as AttendanceStatus,
                    note: noteText
                        ? {
                            type: noteType,
                            note: noteText,
                        }
                        : null,
                },
            ],
        }

        mutate(editedAttendance)
    }

    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        reset(defaultValues);
    }

    const selectedAttendance = useWatch({control, name: "attendance"});

    return (
        <div className={cn("contents", className)}>
            {!isComplete ? (
                <AnimatePresence mode="wait">
                    <MotionDiv initial="hidden" animate="visible" exit="exit" transition={{duration: 0.18}}>
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <FieldGroup>
                                <FieldSet>
                                    <div className="rounded-lg border bg-muted/30 p-4">
                                        <div className="grid gap-1 text-sm">
                                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                                <span className="text-muted-foreground">Student:</span>
                                                <span className="font-medium">
                                                    {capitalizeFirstLetter(initialData?.studentName ?? "—")}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                                <span className="text-muted-foreground">Class:</span>
                                                <span className="font-medium">
                                                    {capitalizeFirstLetter(initialData?.classname ?? "—")}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                                <span className="text-muted-foreground">Date:</span>
                                                <span className="font-medium">{initialData?.date ?? "—"}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Controller
                                            control={control}
                                            name="attendance"
                                            render={({field, fieldState}) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel>Status</FieldLabel>
                                                    <Select
                                                        name={field.name}
                                                        value={field.value ?? ""}
                                                        onValueChange={field.onChange}
                                                        disabled={isPending}
                                                    >
                                                        <SelectTrigger id="attendance-trigger" className="w-full">
                                                            <SelectValue placeholder="Select status"/>
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="present">Present</SelectItem>
                                                            <SelectItem value="absent">Absent</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    {fieldState.invalid && (
                                                        <FieldError id="attendance-error" errors={[fieldState.error]}/>
                                                    )}
                                                </Field>
                                            )}
                                        />

                                        <Controller
                                            control={control}
                                            name="type"
                                            render={({field, fieldState}) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel>Note type</FieldLabel>
                                                    <Select
                                                        name={field.name}
                                                        value={field.value ?? "neutral"}
                                                        onValueChange={field.onChange}
                                                        disabled={isPending || !selectedAttendance}
                                                    >
                                                        <SelectTrigger id="note-type-trigger" className="w-full">
                                                            <SelectValue placeholder="Select note type"/>
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="positive">Positive</SelectItem>
                                                            <SelectItem value="neutral">Neutral</SelectItem>
                                                            <SelectItem value="warning">Warning</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    {fieldState.invalid && (
                                                        <FieldError id="type-error" errors={[fieldState.error]}/>
                                                    )}
                                                </Field>
                                            )}
                                        />
                                    </div>

                                    <Controller
                                        control={control}
                                        name="notes"
                                        render={({field, fieldState}) => (
                                            <Field data-invalid={fieldState.invalid}>
                                                <FieldLabel>Note (optional)</FieldLabel>
                                                <Textarea
                                                    value={field.value ?? ""}
                                                    onChange={field.onChange}
                                                    placeholder="Add a short note (optional)"
                                                    className="min-h-[120px]"
                                                    disabled={isPending || !selectedAttendance}
                                                />
                                                {fieldState.invalid && (
                                                    <FieldError id="notes-error" errors={[fieldState.error]}/>
                                                )}
                                            </Field>
                                        )}
                                    />

                                    <div className="flex justify-end gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="cursor-pointer"
                                            onClick={resetAll}
                                            disabled={isPending}
                                        >
                                            Reset
                                        </Button>
                                        <Button
                                            type="submit"
                                            className="cursor-pointer"
                                            disabled={isPending || !selectedAttendance || !isOnline}
                                        >
                                            {!isOnline ? (
                                                <p className="text-xs text-yellow-600 font-medium">
                                                    Network error
                                                </p>
                                            ) : isPending ? (
                                                <>
                                                    <CustomLoader/>&nbsp;Saving...
                                                </>
                                            ) : "Save Attendance"}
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
                    <h2 className="text-2xl font-bold mb-2">Attendance Saved!</h2>
                    <p className="text-muted-foreground mb-6">
                        {`Attendance for ${capitalizeFirstLetter(initialData?.studentName)} has been updated successfully.`}
                    </p>
                </MotionDiv>
            )}
        </div>
    );
}
