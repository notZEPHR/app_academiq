import React from 'react'
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import Link from "next/link";
import {Route} from "next";
import {cn} from "@/lib/utils";
import {Badge} from "@/components/ui/badge";

interface Data {
    title: string;
    description?: string;
    link?: string;
}

interface InfoCardProps {
    type: string;
    heading: string;
    data: Data[];
}

const InfoCards = ({type, heading, data}: InfoCardProps) => {
    return (
        <div>
            <Card className="h-full">
                <CardHeader>
                    <CardTitle>{heading}</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className={cn("space-y-4", type === "actions" && "flex flex-col")}>
                        {data.map((item) => (
                            type === "activities" || type === "events" ? (
                                <div key={item.title} className="flex items-center gap-4">
                                    {type === "activities" && (
                                        <div className="relative flex h-2 w-2">
                                            <Badge
                                                className="absolute inline-flex h-2 w-2 p-0 rounded-full bg-primary shrink-0 animate-ping"/>
                                            <Badge
                                                className="relative inline-flex h-2 w-2 p-0 rounded-full bg-primary shrink-0"/>
                                        </div>
                                    )}
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">{item.title}</p>
                                        <p className="text-xs text-muted-foreground">{item.description}</p>
                                    </div>
                                </div>
                            ) : (
                                <Link
                                    key={item.title}
                                    href={item.link as Route}
                                    className="w-full text-left text-sm hover:text-primary">
                                    {item.title}
                                </Link>
                            )
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
export default InfoCards
