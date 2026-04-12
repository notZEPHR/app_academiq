import {Card, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Skeleton} from "@/components/ui/skeleton";
import {Button} from "@/components/ui/button";
import {Edit} from "lucide-react";

const Loading = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Timetable</h1>
                    <Skeleton className="h-4 w-[250px]"/>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" disabled>
                        <Edit className="h-4 w-4"/>
                    </Button>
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
                        <Skeleton className="h-9 w-[70px] px-4 space-x-2"/>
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
