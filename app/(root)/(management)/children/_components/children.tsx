"use client";

import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {Badge} from "@/components/ui/badge";
import {useRouter} from "next/navigation";
import * as React from "react";

type Child = {
    id: string;
    name: string;
    class: string;
    grade: string;
    avatar: string;
    status: string;
}

type ChildrenProps = {
    kids: Child[];
}

export default function Children({kids}: ChildrenProps) {
    const {push} = useRouter();
    return (
        <div className="grid gap-4 md:grid-cols-2">
            {kids.map((kid) => (
                <Card key={kid.id} className="cursor-pointer hover:shadow-lg"
                      onClick={() => push(`/students/${kid.id}`)}>
                    <CardHeader>
                        <div className="flex items-center gap-4">
                            <Avatar className="h-16 w-16">
                                <AvatarImage src={kid?.avatar || undefined} alt={kid?.name}/>
                                <AvatarFallback>
                                    {kid.name
                                        .split(" ")
                                        .map((n) => n[0])
                                        .join("")}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <CardTitle>{kid.name}</CardTitle>
                                <CardDescription>{kid.class}</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Current Grade
                      </span>
                                <Badge variant="default">{kid.grade}</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Status</span>
                                <Badge variant="default">{kid.status}</Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
