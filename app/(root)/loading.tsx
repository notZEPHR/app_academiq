import React from 'react'
import {Skeleton} from "@/components/ui/skeleton";

const Loading = () => {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground">
                    Welcome back! Here&apos;s what&apos;s happened so far.
                </p>
            </div>
            <>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {Array.from({length: 4}).map((_, index) => {
                        return <Skeleton key={index} className="h-[110px] w-full"/>
                    })}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <Skeleton className="h-[425px] w-full"/>
                    <Skeleton className="h-[425px] w-full"/>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <Skeleton className="h-[350px] w-full"/>
                    <Skeleton className="h-[350px] w-full"/>
                    <Skeleton className="h-[350px] w-full"/>
                </div>
            </>
        </div>
    )
}
export default Loading
