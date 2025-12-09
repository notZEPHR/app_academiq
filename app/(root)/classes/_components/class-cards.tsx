"use client"

import React from 'react'
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {Users} from "lucide-react";
import {Class} from "@/types/utils";


interface ClassCardsProps {
    classItem: Class;
}

const ClassCards = ({classItem}: ClassCardsProps) => {

    return (
        <div className="cursor-pointer hover:shadow-lg">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        {classItem.name}
                        <Badge>{classItem.department}</Badge>
                    </CardTitle>
                    <CardDescription>{classItem.teacher}</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground"/>
                            <span className="text-sm">{classItem.students} Students</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
export default ClassCards
