import React from 'react'
import {Card, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Select, SelectContent, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Skeleton} from "@/components/ui/skeleton";

const Loading = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Timetable</h1>
                    <p className="text-muted-foreground">
                        View class timetables
                    </p>
                </div>
                <div className="flex gap-2">
                    <Skeleton className="h-10 w-10"/>
                    <Skeleton className="h-10 w-40"/>
                </div>
            </div>

            <Card>
                <div className="flex justify-between">
                    <CardHeader>
                        <CardTitle className="schedule-title">Class Schedule</CardTitle>
                        <CardDescription>Weekly timetable for selected class</CardDescription>
                    </CardHeader>

                    <div className="p-5">
                        <Select disabled>
                            <SelectTrigger className="w-fit sm:w-[180px]">
                                <SelectValue placeholder="Select class"/>
                            </SelectTrigger>
                            <SelectContent>
                                Select class
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="p-6 pt-0">
                    <Skeleton className="h-[700px] w-full"/>
                </div>
            </Card>
        </div>
    )
}
export default Loading
