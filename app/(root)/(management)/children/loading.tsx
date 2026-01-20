import React from 'react'
import {Skeleton} from "@/components/ui/skeleton";

const Loading = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">My Children</h1>
                    <p className="text-muted-foreground">
                        View information about your children
                    </p>
                </div>
                <Skeleton className="h-10 w-40"/>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {
                    Array.from({length: 8}).map((_, index) => (
                        <Skeleton key={index} className="h-[200px] w-full"/>
                    ))
                }
            </div>
        </div>
    )
}
export default Loading
