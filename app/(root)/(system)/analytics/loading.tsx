import React from 'react'
import {Skeleton} from "@/components/ui/skeleton";

const Loading = () => {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
                <p className="text-muted-foreground">
                    Comprehensive analytics and insights
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                {Array.from({length: 4}).map((_, index) => (
                    <Skeleton key={index} className="h-[425px] w-full"/>
                ))}
            </div>
        </div>
    )
}
export default Loading
