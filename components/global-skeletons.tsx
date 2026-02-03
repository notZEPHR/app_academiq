import React from 'react'
import {Skeleton} from "@/components/ui/skeleton";
import {TableCell, TableRow} from "@/components/ui/table";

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
            <Skeleton className="h-[50px] w-[600px] rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[300px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[250px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[150px] w-full rounded-md bg-muted-foreground/15"/>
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