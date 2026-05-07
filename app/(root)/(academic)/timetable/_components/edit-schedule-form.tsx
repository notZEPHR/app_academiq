"use client";

import React, {useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useFieldArray, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import {Field, FieldError, FieldGroup} from "@/components/ui/field";
import {editScheduleSchema} from "@/lib/formSchemas";
import CustomLoader from "@/components/custom-loader";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getClassSubjects} from "@/lib/actions/db-queries";
import {editTimetable} from "@/lib/actions/user-actions";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {toast} from "sonner";
import {Period, Timetable} from "@/types/utils";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.infer<typeof editScheduleSchema>;
const days = ["monday", "tuesday", "wednesday", "thursday", "friday"] as const;
type Day = (typeof days)[number]

type TimetableItem = {
    id: string,
    periodId: string,
    monday: string | null,
    tuesday: string | null,
    wednesday: string | null,
    thursday: string | null,
    friday: string | null,
};

interface EditScheduleFormProps {
    timetable: Timetable[];
    classId: string;
    periods: Period[];
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

const isSpecialPeriod = (name?: string) => {
    return name === "break" || name === "lunch"
}

const timeTableData = (timetable: Timetable[]): TimetableItem[] => {
    const map = new Map<string, TimetableItem & { position: number }>();

    timetable.forEach((item) => {
        if (!map.has(item.periodId)) {
            map.set(item.periodId, {
                id: item.id,
                periodId: item.periodId,
                position: item.position,
                monday: null,
                tuesday: null,
                wednesday: null,
                thursday: null,
                friday: null,
            })
        }

        const row = map.get(item.periodId)!;
        const day = item.day as keyof Omit<TimetableItem, "periodId" | "position">;

        row[day] = item.subjectId;
    })

    return Array.from(map.values())
        .sort((a, b) => a.position - b.position)
}

export default function EditScheduleForm({
                                             timetable,
                                             classId,
                                             periods,
                                             className,
                                             onCompleteChange
                                         }: EditScheduleFormProps) {
    const [isComplete, setIsComplete] = useState(false);
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const times = periods.flat().map((t) => {
        return {
            id: t.id,
            name: t.name,
            startTime: (t.startTime).slice(0, 5),
            endTime: (t.endTime).slice(0, 5),
        }
    })

    const defaultValues: FormSchema = {
        classId: "",
        timetable: times.map(t => ({
            id: t.id,
            periodId: t.id,
            monday: "",
            tuesday: "",
            wednesday: "",
            thursday: "",
            friday: "",
        })) || []
    };

    const queryClient = useQueryClient();
    const orgId = activeOrganization?.id

    const {data: classSubjects, isPending: loadingSubjects} = useQuery({
        queryKey: ['subjects', orgId, 'student-subjects', classId],
        queryFn: () => getClassSubjects(classId),
        enabled: !!classId && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const subjects = classSubjects?.map((subject) => {
        return {
            id: subject.id,
            name: capitalizeFirstLetter(subject.name),
        }
    }) ?? []

    const {mutate, isPending} = useMutation({
        mutationFn: editTimetable,
        mutationKey: ["edit-timetable", classId],
        onSuccess: () => {
            setIsComplete(true);
            onCompleteChange?.(true);
            toast.success("Timetable updated successfully!");
            queryClient.invalidateQueries({queryKey: ["class-timetable", classId]})
        },
        onError: (error) => {
            console.error("Error updating timetable:", error);
            toast.error(error.message);
        },
    })
    const {control, reset, handleSubmit} = useForm<FormSchema>({
        resolver: zodResolver(editScheduleSchema),
        defaultValues,
    });

    const {fields} = useFieldArray({
        control,
        name: "timetable"
    })

    React.useEffect(() => {
        if (timetable.length) {
            reset({
                classId,
                timetable: timeTableData(timetable)
            });
        }
    }, [timetable, classId, reset])

    const onSubmit = (data: FormSchema) => {
        mutate(data)
    };

    const resetAll = () => {
        setIsComplete(false);
        onCompleteChange?.(false);
        reset(defaultValues);
    };

    return (
        <div className={cn("w-full mx-auto p-6 rounded-lg bg-card/40", className)}>
            {!isComplete ? (
                <AnimatePresence mode="wait">
                    <MotionDiv
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        transition={{duration: 0.3}}
                    >
                        <form
                            onSubmit={handleSubmit(onSubmit)}
                            className="space-y-6"
                        >
                            <FieldGroup>
                                {/* Timetable Section */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between px-1">
                                        <h3 className="text-sm font-medium text-muted-foreground">Weekly Schedule</h3>
                                        <p className="text-xs text-muted-foreground italic">Select subjects for each
                                            period</p>
                                    </div>
                                    <div
                                        className="rounded-xl border border-border/50  max-h-[30vh] overflow-y-auto bg-card/30 shadow-sm">
                                        <Table containerClassName="overflow-visible">
                                            <TableHeader className="bg-muted">
                                                <TableRow className="border-b-0 hover:bg-transparent">
                                                    <TableHead
                                                        className="sticky top-0 z-30 w-[120px] bg-muted font-semibold text-center h-10 px-2 py-1">Period</TableHead>
                                                    {days.map((d) => (
                                                        <TableHead key={d}
                                                                   className="sticky top-0 z-30 bg-muted capitalize font-semibold text-center h-10 px-2 py-1">
                                                            {capitalizeFirstLetter(d)}
                                                        </TableHead>
                                                    ))}
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {fields.map((fieldItem, index) => {
                                                    const period = times.find(t => t.id === fieldItem.periodId);
                                                    const isSpecial = isSpecialPeriod(period?.name);

                                                    return (
                                                        <TableRow key={fieldItem.id}
                                                                  className="hover:bg-muted/30 border-b-0">
                                                            <TableCell
                                                                className="font-medium text-center py-2 px-2 whitespace-nowrap">
                                                                {period?.startTime} - {period?.endTime}
                                                            </TableCell>
                                                            {days.map((day: Day) => (
                                                                <TableCell key={day} className="py-2 px-1">
                                                                    <Controller
                                                                        name={`timetable.${index}.${day}` as const}
                                                                        control={control}
                                                                        render={({field, fieldState}) => (
                                                                            <Field data-invalid={fieldState.invalid}>
                                                                                {isSpecial ? (
                                                                                    <div
                                                                                        className="text-muted-foreground text-sm py-2 px-6">
                                                                                        {capitalizeFirstLetter(period?.name || "")}
                                                                                    </div>
                                                                                ) : (
                                                                                    <Select
                                                                                        value={field.value || undefined}
                                                                                        onValueChange={field.onChange}
                                                                                    >
                                                                                        <SelectTrigger
                                                                                            className="w-full h-9 bg-transparent border-0 shadow-none focus:ring-0 focus:bg-accent/50 transition-colors px-2"
                                                                                            aria-invalid={fieldState.invalid}
                                                                                        >
                                                                                            <SelectValue
                                                                                                placeholder="Select subject"/>
                                                                                        </SelectTrigger>
                                                                                        <SelectContent>
                                                                                            {!subjects.length && (
                                                                                                <SelectItem
                                                                                                    value="please-select-class"
                                                                                                    className="cursor-not-allowed"
                                                                                                    disabled>
                                                                                                    Please select a
                                                                                                    class
                                                                                                    first.
                                                                                                </SelectItem>
                                                                                            )}
                                                                                            {loadingSubjects ? (
                                                                                                <SelectItem
                                                                                                    value="loading"
                                                                                                    disabled>
                                                                                                    Loading...
                                                                                                </SelectItem>
                                                                                            ) : (
                                                                                                subjects.map((s) => (
                                                                                                    <SelectItem
                                                                                                        key={s.id}
                                                                                                        value={s.id}>
                                                                                                        {s.name}
                                                                                                    </SelectItem>
                                                                                                ))
                                                                                            )}

                                                                                        </SelectContent>
                                                                                    </Select>
                                                                                )}
                                                                                {fieldState.invalid && (
                                                                                    <FieldError
                                                                                        id="class-id-error"
                                                                                        errors={[fieldState.error]}
                                                                                        className="form-error"
                                                                                    />
                                                                                )}
                                                                            </Field>
                                                                        )}
                                                                    />
                                                                </TableCell>
                                                            ))}
                                                        </TableRow>
                                                    )
                                                })}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>
                            </FieldGroup>

                            <div className="flex justify-end gap-3 pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="cursor-pointer"
                                    disabled={isPending}
                                    onClick={resetAll}
                                >
                                    Reset
                                </Button>
                                <Button
                                    className="cursor-pointer"
                                    type="submit"
                                    disabled={isPending || !isOnline}
                                >
                                    {!isOnline ? (
                                        <p className="text-xs text-yellow-600 font-medium">
                                            Network error
                                        </p>
                                    ) : isPending ? (
                                        <>
                                            <CustomLoader/>&nbsp;Updating...
                                        </>
                                    ) : (
                                        "Update Schedule"
                                    )}
                                </Button>
                            </div>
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
                    <h2 className="text-2xl font-bold mb-2">Schedule Updated!</h2>
                    <p className="text-muted-foreground mb-6">
                        The schedule has been successfully updated to the timetable.
                    </p>
                </MotionDiv>
            )}
        </div>
    );
}
