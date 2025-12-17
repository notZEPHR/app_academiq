"use client"

import React from 'react'
import {Card, CardContent, CardHeader} from "@/components/ui/card";
import {Download, FileText, Search} from "lucide-react";
import {Input} from "@/components/ui/input";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {Resource} from "@/types/utils";

interface ResourceCardProps {
    resources: Resource[];
}

const ResourceCards = ({resources}: ResourceCardProps) => {
    const handleDownload = () => {
        console.log("File Downloaded");
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
                        <Input placeholder="Search resources..." className="pl-8"/>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {resources.map((resource) => (
                        <div
                            key={resource.id}
                            className="flex items-center justify-between rounded-lg border p-4"
                        >
                            <div className="flex items-center gap-4">
                                <FileText className="h-8 w-8 text-muted-foreground"/>
                                <div>
                                    <p className="font-medium">{resource.name}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Badge variant="outline">{resource.type}</Badge>
                                        {/*<span className="text-sm text-muted-foreground">*/}
                                        {/*  {resource.category}*/}
                                        {/*</span>*/}
                                        <span className="text-sm text-muted-foreground">•</span>
                                        <span className="text-sm text-muted-foreground">
                                            {resource.size}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <Button
                                variant="ghost"
                                onClick={handleDownload}
                                size="icon"
                                className="cursor-pointer"
                            >
                                <Download className="h-4 w-4"/>
                            </Button>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
export default ResourceCards
