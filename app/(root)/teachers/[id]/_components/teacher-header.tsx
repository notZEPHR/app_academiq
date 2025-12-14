"use client";

import React from "react";
import {Card, CardContent, CardHeader} from "@/components/ui/card";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {Button} from "@/components/ui/button";
import {Badge} from "@/components/ui/badge";
import {Separator} from "@/components/ui/separator";
import {
    Bell,
    BookOpen,
    Building2,
    Cake,
    CalendarDays,
    Edit3,
    IdCard,
    Mail,
    Mars,
    Phone,
    Users,
    Venus,
} from "lucide-react";
import {calculateAge, cn} from "@/lib/utils";
import {statusConfig} from "@/constants/utils";
import Link from "next/link";
import {useTeacherStore} from "@/lib/store/teacher-store";

function initials(name: string) {
    const parts = name.trim().split(/\s+/);
    return parts
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("");
}

export function TeacherHeader() {
    const teacher = useTeacherStore((state) => state.data!.teacher)
    const status = statusConfig[teacher!.status];
    const openDialog = useTeacherStore((state) => state.openDialog)

    return (
        <Card className="overflow-hidden">
            <CardHeader className="p-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16 ring-2 ring-border">
                            <AvatarImage src={teacher.image} alt={teacher.name}/>
                            <AvatarFallback>{initials(teacher.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h1 className="text-xl sm:text-2xl font-semibold leading-tight">
                                    {teacher.name}
                                </h1>
                                <Badge
                                    variant="outline"
                                    className={cn("border-0", status.className)}
                                >
                                    {status.label}
                                </Badge>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <IdCard className="h-4 w-4"/> {teacher.userId}
                </span>
                                <Separator orientation="vertical" className="h-4"/>
                                <span className="inline-flex items-center gap-1">
                  <Mail className="h-4 w-4"/> {teacher.email}
                </span>
                                <Separator orientation="vertical" className="h-4"/>
                                <span className="inline-flex items-center gap-1">
                  <Phone className="h-4 w-4"/> {teacher.phone}
                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" className="gap-2" asChild>
                            <Link href="/messages" aria-label="Notify teacher">
                                <Bell className="h-4 w-4"/>
                            </Link>
                        </Button>
                        <Button
                            className="gap-2 cursor-pointer"
                            onClick={openDialog}
                            aria-label="Edit teacher"
                        >
                            <Edit3 className="h-4 w-4"/> Edit Teacher
                        </Button>
                    </div>
                </div>
                <Separator/>
            </CardHeader>
            <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div className="space-y-1">
                        <div className="text-muted-foreground">Department</div>
                        <div className="font-medium inline-flex items-center gap-2">
                            <Building2 className="h-4 w-4"/> {teacher.department}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground">Subject</div>
                        <div className="font-medium inline-flex items-center gap-2">
                            <BookOpen className="h-4 w-4"/> {teacher.subject}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground">Head Of</div>
                        <div className="font-medium inline-flex items-center gap-2">
                            <Users className="h-4 w-4"/> {teacher.headOf}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground">Age</div>
                        <div className="font-medium inline-flex items-center gap-2">
                            <Cake className="h-4 w-4"/> {calculateAge(teacher.dob)} years
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground">Hire Date</div>
                        <div className="font-medium inline-flex items-center gap-2">
                            <CalendarDays className="h-4 w-4"/>{" "}
                            {new Date(teacher.hireDate).toLocaleDateString()}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground">Hire Date</div>
                        <div className="font-medium inline-flex items-center gap-2">
                            {teacher.gender === "Male" ? (
                                <>
                                    <Mars className="h-4 w-4"/> <p>{teacher.gender}</p>
                                </>
                            ) : (
                                <>
                                    <Venus className="h-4 w-4"/> <p>{teacher.gender}</p>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
