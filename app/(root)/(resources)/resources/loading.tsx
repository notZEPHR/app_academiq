import React from 'react'
import {Skeleton} from "@/components/ui/skeleton";
import {Search} from "lucide-react";
import {Input} from "@/components/ui/input";
import {Card, CardHeader} from "@/components/ui/card";

const Loading = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Resources Library
                    </h1>
                    <p className="text-muted-foreground">
                        View Resources
                    </p>
                </div>
                <Skeleton className="h-10 w-40"/>
            </div>
            <div>
                <Card>
                    <CardHeader className="pb-3">
                        <div className="relative">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
                            <Input
                                placeholder="Search resources..."
                                className="pl-8"
                            />
                        </div>
                    </CardHeader>
                    <div className="p-3 sm:p-6">
                        <Skeleton className="h-[500px] w-full"/>
                    </div>
                </Card>
            </div>
        </div>
    )
}
export default Loading
