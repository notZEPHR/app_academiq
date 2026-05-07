"use client";

import {Card, CardContent, CardHeader} from "@/components/ui/card";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {Button} from "@/components/ui/button";
import {Separator} from "@/components/ui/separator";
import {Cake, CalendarDays, Edit3, IdCard, Mars, Send, User2, Venus,} from "lucide-react";
import {calculateAge, capitalizeFirstLetter, cn, formatDate, isRole} from "@/lib/utils";
import Link from "next/link";
import {useStudentStore} from "@/lib/store/student-store";
import {useAuthStore} from "@/lib/store/auth-store";
import {statusConfig} from "@/constants/utils";
import {Badge} from "@/components/ui/badge";
import {useQuery} from "@tanstack/react-query";
import {getActiveUserRole} from "@/lib/actions/db-queries";
import {Role} from "@/lib/sidebar-data";
import {useOrganization} from "@/components/providers/organization-provider";

function initials(name: string) {
    const parts = name.trim().split(/\s+/);
    return parts
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("");
}

export function StudentHeader() {

    const student = useStudentStore((state) => state.data)
    const status = student ? statusConfig[student.status] : null;
    const openDialog = useStudentStore((state) => state.openDialog)
    const userId = useAuthStore((state) => state.user?.id)
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id
    const {data: role} = useQuery({
        queryKey: ["user_role", orgId, userId],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!userId && !!orgId,
    })
    const user_role: Role = isRole(role) ? role : "user"

    return (
        <Card className="overflow-hidden">
            <CardHeader className="p-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16 ring-2 ring-border">
                            <AvatarImage src={student?.image} alt={student?.name ?? "initials"}/>
                            <AvatarFallback
                                className="text-3xl font-semibold">{initials(student?.name ?? "")}</AvatarFallback>
                        </Avatar>
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h1 className="text-xl sm:text-2xl font-semibold leading-tight">
                                    {capitalizeFirstLetter(student?.name)}
                                </h1>
                                <Badge
                                    variant="outline"
                                    className={cn("border-0", status ? status.className : "")}
                                >
                                    {status ? status.label : null}
                                </Badge>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                {/*<span className="inline-flex items-center gap-1">*/}
                                {/*  <IdCard className="h-4 w-4"/> {student?.admissionNumber}*/}
                                {/*</span>*/}
                                <Separator orientation="vertical" className="h-4"/>
                                <span className="inline-flex items-center gap-1">
                  <User2 className="h-4 w-4"/> {capitalizeFirstLetter(student?.class)}
                </span>
                                <Separator orientation="vertical" className="h-4"/>
                                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-4 w-4"/> Enrolled{" "}
                                    {/*{new Date(student?.enrollmentDate ?? "").toLocaleDateString()}*/}
                                    {student?.enrollmentDate ? formatDate(new Date(student?.enrollmentDate)) : ""}
                </span>
                            </div>
                        </div>
                    </div>
                    {user_role === "admin" && (
                        <div className="flex items-center gap-2">
                            <Button variant="outline" className="gap-2" asChild>
                                <Link href="/messages" aria-label="Notify student">
                                    <Send className="h-4 w-4"/>
                                </Link>
                            </Button>
                            <Button
                                className="gap-2 cursor-pointer"
                                onClick={openDialog}
                                aria-label="Edit student"
                            >
                                <Edit3 className="h-4 w-4"/> Edit Student
                            </Button>
                        </div>
                    )}
                </div>
                <Separator/>
            </CardHeader>
            <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div className="space-y-1">
                        {/*<div className="text-muted-foreground">Student ID</div>*/}
                        {/*<div className="font-medium">{student?.id}</div>*/}
                        <div className="text-muted-foreground">Admission Number</div>
                        <div className="font-medium inline-flex items-center gap-2">
                            <IdCard className="h-4 w-4"/> {student?.admissionNumber}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground">Date of Birth</div>
                        <div className="font-medium inline-flex items-center gap-2">
                            <CalendarDays className="h-4 w-4"/>{" "}
                            {/*{new Date(student?.dateOfBirth ?? "").toLocaleDateString()}*/}
                            {student?.dateOfBirth ? formatDate(new Date(student?.dateOfBirth)) : ""}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground">Age</div>
                        <div className="font-medium inline-flex items-center gap-2">
                            <Cake className="h-4 w-4"/> {calculateAge(student?.dateOfBirth ?? "")} Years
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground">Gender</div>
                        <div className="flex font-medium gap-1">
                            {student?.gender === "male" ? (
                                <>
                                    <Mars className="h-4 w-4"/>
                                    <p>{capitalizeFirstLetter(student?.gender)}</p>
                                </>
                            ) : (
                                <>
                                    <Venus className="h-4 w-4"/>
                                    <p>{capitalizeFirstLetter(student?.gender)}</p>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
