"use client";

import {Card, CardContent, CardHeader,} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Badge} from "@/components/ui/badge";
import {Download, FileText, Search, Upload} from "lucide-react";

const resources = [
    {
        id: 1,
        name: "Mathematics Textbook",
        type: "PDF",
        size: "2.5 MB",
        category: "Textbook",
        uploadDate: "2024-01-15",
    },
    {
        id: 2,
        name: "Science Lab Manual",
        type: "PDF",
        size: "1.8 MB",
        category: "Manual",
        uploadDate: "2024-01-20",
    },
    {
        id: 3,
        name: "English Grammar Guide",
        type: "PDF",
        size: "3.2 MB",
        category: "Guide",
        uploadDate: "2024-02-01",
    },
];

export default function ResourcesPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Resources Library
                    </h1>
                    <p className="text-muted-foreground">
                        Manage educational resources and materials
                    </p>
                </div>
                <Button>
                    <Upload className="mr-2 h-4 w-4"/>
                    Upload Resource
                </Button>
            </div>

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
                                            <span className="text-sm text-muted-foreground">
                        {resource.size}
                      </span>
                                            <span className="text-sm text-muted-foreground">•</span>
                                            <span className="text-sm text-muted-foreground">
                        {resource.category}
                      </span>
                                        </div>
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon">
                                    <Download className="h-4 w-4"/>
                                </Button>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
