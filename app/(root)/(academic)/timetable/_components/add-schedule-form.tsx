"use client";

import {useState} from "react";
import {AnimatePresence, MotionDiv} from "@/app/(root)/_components/lazy-motion";
import {z} from "zod";
import {Controller, useFieldArray, useForm, useWatch} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSet} from "@/components/ui/field";
import {addScheduleSchema} from "@/lib/formSchemas";
import CustomLoader from "@/components/custom-loader";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getAllClasses, getClassSubjects} from "@/lib/actions/db-queries";
import {addTimetable} from "@/lib/actions/user-actions";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Period} from "@/types/utils";
import {toast} from "sonner";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type FormSchema = z.infer<typeof addScheduleSchema>;
const days = ["monday", "tuesday", "wednesday", "thursday", "friday"] as const;
type Day = (typeof days)[number]

interface AddScheduleFormProps {
    periods: Period[]
    className?: string;
    onCompleteChange?: (isComplete: boolean) => void;
}

const isSpecialPeriod = (name?: string) => {
    return name === "break" || name === "lunch"
}

export default function AddScheduleForm({periods, className, onCompleteChange}: AddScheduleFormProps) {
    const [isComplete, setIsComplete] = useState(false);
    const [selectedClassId, setSelectedClassId] = useState<string>("");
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

    const {data: allClasses, isLoading: loadingClasses} = useQuery({
        queryKey: ['all-classes', orgId],
        queryFn: getAllClasses,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const classes = allClasses?.map(cls => ({label: capitalizeFirstLetter(cls.name), value: cls.id})) || [];

    const {data: classSubjects, isPending: loadingSubjects} = useQuery({
        queryKey: ['subjects', orgId, 'student-subjects', selectedClassId],
        queryFn: () => getClassSubjects(selectedClassId),
        enabled: !!selectedClassId && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const subjects = classSubjects?.map((subject) => {
        return {
            id: subject.id,
            name: capitalizeFirstLetter(subject.name),
        }
    }) ?? []

    const {mutate, isPending} = useMutation({
        mutationFn: addTimetable,
        mutationKey: ["add-timetable", selectedClassId,],
        onSuccess: () => {
            setIsComplete(true);
            onCompleteChange?.(true);
            toast.success("Timetable added successfully!");
            queryClient.invalidateQueries({queryKey: ["timetable"]})
        },
        onError: (error) => {
            console.error("Error adding timetable:", error);
            toast.error(error.message);
        },
    })
    const {control, reset, handleSubmit} = useForm<FormSchema>({
        resolver: zodResolver(addScheduleSchema),
        defaultValues,
    });

    const watchedClassId = useWatch({control, name: "classId"});
    if (watchedClassId !== selectedClassId) {
        setSelectedClassId(watchedClassId);
    }

    const {fields} = useFieldArray({
        control,
        name: "timetable"
    })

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
                                {/* Class Selection */}
                                <FieldSet className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                                        <Controller
                                            name="classId"
                                            control={control}
                                            render={({field, fieldState}) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel>Class</FieldLabel>
                                                    <Select
                                                        value={field.value ?? ""}
                                                        onValueChange={field.onChange}
                                                        disabled={isPending}
                                                    >
                                                        <SelectTrigger
                                                            className="w-full"
                                                            aria-invalid={fieldState.invalid}
                                                        >
                                                            <SelectValue placeholder="Select class"/>
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {loadingClasses ? (
                                                                <SelectItem value="loading">
                                                                    Loading...
                                                                </SelectItem>
                                                            ) : (
                                                                classes.map((cls) => (
                                                                    <SelectItem key={cls.value}
                                                                                value={cls.value}>
                                                                        {cls.label}
                                                                    </SelectItem>
                                                                ))
                                                            )}
                                                        </SelectContent>
                                                    </Select>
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
                                    </div>
                                </FieldSet>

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
                                                                                        value={(field.value ?? "") as string}
                                                                                        onValueChange={field.onChange}
                                                                                        disabled={isPending}
                                                                                    >
                                                                                        <SelectTrigger
                                                                                            className="w-full h-9 bg-transparent border-0 shadow-none focus:ring-0 focus:bg-accent/50 transition-colors px-2"
                                                                                            aria-invalid={fieldState.invalid}
                                                                                        >
                                                                                            <SelectValue
                                                                                                placeholder="Select subject"/>
                                                                                        </SelectTrigger>
                                                                                        <SelectContent>
                                                                                            {(!selectedClassId && !subjects.length) && (
                                                                                                <SelectItem
                                                                                                    value="please-select-class"
                                                                                                    className="cursor-not-allowed"
                                                                                                    disabled>
                                                                                                    Please select a
                                                                                                    class
                                                                                                    first.
                                                                                                </SelectItem>
                                                                                            )}
                                                                                            {(selectedClassId && loadingSubjects) ? (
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
                                            <CustomLoader/>&nbsp;Submitting...
                                        </>
                                    ) : (
                                        "Add Schedule"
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
                    <h2 className="text-2xl font-bold mb-2">Schedule Added!</h2>
                    <p className="text-muted-foreground mb-6">
                        The schedule has been successfully added to the timetable.
                    </p>
                    <Button
                        className="cursor-pointer"
                        onClick={resetAll}
                    >
                        Add Another Schedule
                    </Button>
                </MotionDiv>
            )}
        </div>
    );
}
