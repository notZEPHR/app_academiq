import React from 'react'
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {Calendar} from "lucide-react";
import {Exam, ExamStatus} from "@/types/utils";
import {examStatusConfig} from "@/constants/utils";
import {cn} from "@/lib/utils";

interface ExamCardProps {
    examItem: Exam;
}

function StatusBadge({status}: { status: ExamStatus }) {
    const config = examStatusConfig[status];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

const ExamCards = ({examItem}: ExamCardProps) => {
    return (
        <div className="cursor-pointer hover:shadow-lg">
            <Card key={examItem.id}>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        {examItem.name}
                        <StatusBadge status={examItem.status}/>
                    </CardTitle>
                    <CardDescription>{examItem.class}</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground"/>
                            <span className="text-sm">{examItem.date}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
export default ExamCards
