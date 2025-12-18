import React from 'react'
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Calendar} from "lucide-react";

const Notifications = () => {
    return (
        <div className="p-2">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <span>Welcome</span>
                    </CardTitle>
                    <CardDescription>Greetings from your team</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground"/>
                            <span className="text-sm">10.10.2025</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
export default Notifications
