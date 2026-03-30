import React from 'react'
import {Skeleton} from "@/components/ui/skeleton";
import {TableCell, TableRow} from "@/components/ui/table";
import {NotebookPen} from "lucide-react";
import {RadioGroup, RadioGroupItem} from "@/components/ui/radio-group";
import {Label} from "@/components/ui/label";
import {Avatar, AvatarGroup} from "@/components/ui/avatar";

export const ChartsSkeleton = () => {
    return (
        <div className="grid gap-4 md:grid-cols-2 w-full">
            <Skeleton className="h-[425px] w-full rounded-md"/>
            <Skeleton className="h-[425px] w-full rounded-md"/>
        </div>
    )
}

export const StatsCardsSkeleton = () => {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-[100px] w-full rounded-md"/>
            <Skeleton className="h-[100px] w-full rounded-md"/>
            <Skeleton className="h-[100px] w-full rounded-md"/>
            <Skeleton className="h-[100px] w-full rounded-md"/>
        </div>
    )
}

export const SentMessageSkeleton = () => {
    return (
        <div className="space-y-2">
            {Array.from({length: 4}).map((_, index) => (
                <div
                    key={index}
                    className="flex items-center gap-2 sm:gap-3 rounded-lg p-2 sm:p-3"
                >
                    <AvatarGroup>
                        {Array.from({length: 2}).map((_, index) => (
                            <Skeleton key={index}
                                      className="flex size-12 shrink-0 overflow-hidden rounded-full select-none data-[size=lg]:size-10 data-[size=sm]:size-6"/>
                        ))}
                    </AvatarGroup>
                    <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <div className="text-xs sm:text-sm font-medium truncate">
                                <Skeleton className="h-3 w-[150px] bg-muted-foreground/15"/>
                            </div>
                        </div>
                        <div className="text-xs text-muted-foreground truncate mt-0.5">
                            <Skeleton className="h-3 w-[450px] bg-muted-foreground/15"/>
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                            <Skeleton className="h-3 w-[50px] bg-muted-foreground/15"/>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

export const ReceivedMessageSkeleton = () => {
    return (
        <div className="space-y-2">
            {Array.from({length: 4}).map((_, index) => (
                <div
                    key={index}
                    className="flex items-center gap-2 sm:gap-3 rounded-lg p-2 sm:p-3"
                >
                    <Avatar className="h-12 w-12">
                        <Skeleton key={index}
                                  className="flex size-12 shrink-0 overflow-hidden rounded-full select-none data-[size=lg]:size-10 data-[size=sm]:size-6"/>
                    </Avatar>
                    <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <div className="text-xs sm:text-sm font-medium truncate">
                                <Skeleton className="h-3 w-[150px] bg-muted-foreground/15"/>
                            </div>
                        </div>
                        <div className="text-xs text-muted-foreground truncate mt-0.5">
                            <Skeleton className="h-3 w-[450px] bg-muted-foreground/15"/>
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                            <Skeleton className="h-3 w-[50px] bg-muted-foreground/15"/>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

export const InfoCardsSkeleton = () => {
    return (
        <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-[300px] w-full rounded-md"/>
            <Skeleton className="h-[300px] w-full rounded-md"/>
            <Skeleton className="h-[300px] w-full rounded-md"/>
        </div>
    )
}

export const DashboardSkeleton = () => {
    return (
        <>
            <StatsCardsSkeleton/>
            <ChartsSkeleton/>
            <InfoCardsSkeleton/>
        </>
    )
}

export const TableSkeleton = () => {
    return (
        <Skeleton className="h-[30px] w-full rounded-md"/>
    )
}

export const StudentTabsSkeleton = () => {
    return (
        <div className="space-y-6">
            <Skeleton className="h-[300px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[50px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[300px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[250px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[150px] w-full rounded-md bg-muted-foreground/15"/>
        </div>
    )
}

export const TeacherTabsSkeleton = () => {
    return (
        <div className="space-y-6">
            <Skeleton className="h-[300px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[50px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[300px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[250px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[150px] w-full rounded-md bg-muted-foreground/15"/>
        </div>
    )
}

export const DepartmentTabsSkeleton = () => {
    return (
        <div className="space-y-6">
            <Skeleton className="h-[300px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[50px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[300px] w-full rounded-md bg-muted-foreground/15"/>
            {/*<Skeleton className="h-[250px] w-full rounded-md bg-muted-foreground/15"/>*/}
            {/*<Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>*/}
            {/*<Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>*/}
            {/*<Skeleton className="h-[150px] w-full rounded-md bg-muted-foreground/15"/>*/}
        </div>
    )
}

export const BehaviourNotesSkeleton = () => {
    return (
        <div className="flex flex-col gap-5">
            <div className="space-y-2">
                <Skeleton className="h-2.5 w-[100px] rounded-md bg-muted-foreground/15"/>
                <Skeleton className="h-2.5 w-[150px] rounded-md bg-muted-foreground/15"/>
            </div>
            <div className="space-y-2">
                <Skeleton className="h-2.5 w-[100px] rounded-md bg-muted-foreground/15"/>
                <Skeleton className="h-2.5 w-[150px] rounded-md bg-muted-foreground/15"/>
            </div>
            <div className="space-y-2">
                <Skeleton className="h-2.5 w-[100px] rounded-md bg-muted-foreground/15"/>
                <Skeleton className="h-2.5 w-[150px] rounded-md bg-muted-foreground/15"/>
            </div>
        </div>
    )
}

export const ClassSubjectsSkeleton = () => {
    return (
        <>
            {Array.from({length: 5}).map((_, index) => (
                <TableRow key={index}>
                    <TableCell>
                        <Skeleton className="h-4 w-[150px] rounded-md bg-muted-foreground/15"/>
                    </TableCell>
                    <TableCell>
                        <Skeleton className="h-4 w-[150px] rounded-md bg-muted-foreground/15"/>
                    </TableCell>
                </TableRow>
            ))}
        </>
    )
}

export const ClassesSkeleton = () => {
    return (
        <div className="space-y-6">
            {/*<div className="flex justify-between items-center">*/}
            {/*    <div className="space-y-2">*/}
            {/*        <h1 className="text-3xl font-bold tracking-tight">Classes</h1>*/}
            {/*        <Skeleton className="h-[15px] w-60"/>*/}
            {/*    </div>*/}
            {/*    <Skeleton className="h-10 w-40"/>*/}
            {/*</div>*/}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {
                    Array.from({length: 4}).map((_, index) => (
                        <Skeleton key={index} className="h-[200px] w-full"/>
                    ))
                }
            </div>
        </div>
    )
}

export const ExamsSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {
                    Array.from({length: 4}).map((_, index) => (
                        <Skeleton key={index} className="h-[200px] w-full"/>
                    ))
                }
            </div>
        </div>
    )
}

export const AnnouncementsSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {
                    Array.from({length: 4}).map((_, index) => (
                        <Skeleton key={index} className="h-[200px] w-full"/>
                    ))
                }
            </div>
        </div>
    )
}

export const AssignmentsSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {
                    Array.from({length: 4}).map((_, index) => (
                        <Skeleton key={index} className="h-[200px] w-full"/>
                    ))
                }
            </div>
        </div>
    )
}

export const AttendanceStatsSkeleton = () => {
    return (
        <>
            <div className="grid grid-cols-3 gap-3 text-center">
                <Skeleton className="h-20 w-full rounded-md bg-muted-foreground/15"/>
                <Skeleton className="h-20 w-full rounded-md bg-muted-foreground/15"/>
                <Skeleton className="h-20 w-full rounded-md bg-muted-foreground/15"/>
            </div>
            <div>
                <div className="mb-2 text-sm text-muted-foreground">
                    Attendance Rate
                </div>
                <div className="h-2.5 w-full rounded bg-muted-foreground/15">
                    <Skeleton/>
                </div>
                <div className="mt-2 text-xs text-muted-foreground">
                    <Skeleton className="h-2.5 w-[150px] rounded-md bg-muted-foreground/15"/>
                </div>
            </div>
        </>
    )
}

export const GuardiansSkeleton = () => {
    return (
        <>
            <Skeleton className="h-[220px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[220px] w-full rounded-md bg-muted-foreground/15"/>
        </>
    )
}

export const AttendanceNamesSkeleton = () => {
    return (
        <>
            {Array.from({length: 8}).map((_, index) => (
                <div
                    key={index}
                    className="flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                    <div className="flex items-center gap-5">
                        <NotebookPen className="h-4 w-4"/>
                        <Skeleton className="h-8 w-[400px] rounded-md bg-muted-foreground/15"/>
                    </div>

                    <RadioGroup className="flex flex-wrap items-center gap-4 sm:justify-end" disabled>
                        <div
                            className="flex items-center gap-2">
                            <RadioGroupItem value="" disabled/>
                            <Label>
                                Present
                            </Label>
                        </div>

                        <div
                            className="flex items-center gap-2">
                            <RadioGroupItem value="" disabled/>
                            <Label>
                                Absent
                            </Label>
                        </div>
                    </RadioGroup>
                </div>
            ))}
        </>
    )
}