"use client";

import React from "react";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {capitalizeFirstLetter, cn, formatDate} from "@/lib/utils";
import {BookOpen, Building2, CheckCircle2, FileSpreadsheet, Info, Users} from "lucide-react";
import dynamic from "next/dynamic";
import {TeacherInfo} from "@/types/utils";
import {useQuery} from "@tanstack/react-query";
import {getTeacherClasses, getTeacherSubjects} from "@/lib/actions/db-queries";
import {ClassSubjectsSkeleton} from "@/components/global-skeletons";
import {useOrganization} from "@/components/providers/organization-provider";

const ResumePreview = dynamic(() => import("./resume-preview"), {ssr: false})

type TeacherTabsProps = {
    teacher: TeacherInfo;
}

export function TeacherTabs({teacher}: TeacherTabsProps) {
    const teacherId = teacher.id;
    const {activeOrganization} = useOrganization()
    const orgId = activeOrganization?.id

    return (
        <Tabs defaultValue="overview" className="w-full">
            <div className="flex items-center justify-between">
                <TabsList className="flex-wrap tabs">
                    <TabsTrigger value="overview" className="gap-2">
                        <Info className="h-4 w-4"/>
                        <span className="tabs-text">Overview</span>
                    </TabsTrigger>
                    <TabsTrigger value="subjects" className="gap-2">
                        <BookOpen className="h-4 w-4"/>
                        <span className="tabs-text">Subjects</span>
                    </TabsTrigger>
                    <TabsTrigger value="resume" className="gap-2">
                        <FileSpreadsheet className="h-4 w-4"/>
                        <span className="tabs-text">Resume</span>
                    </TabsTrigger>
                    {/*<TabsTrigger value="schedule" className="gap-2">*/}
                    {/*    <Clock className="h-4 w-4"/>*/}
                    {/*    <span className="tabs-text">Schedule</span>*/}
                    {/*</TabsTrigger>*/}
                </TabsList>
            </div>

            <TabsContent value="overview" className="mt-6">
                <OverviewTab teacher={teacher} orgId={orgId}/>
            </TabsContent>

            <TabsContent value="subjects" className="mt-6">
                <SubjectsTab id={teacherId} orgId={orgId}/>
            </TabsContent>

            <TabsContent value="resume" className="mt-6">
                <ResumeTab id={teacher.id} teacherName={teacher.name}/>
            </TabsContent>

            {/*<TabsContent value="schedule" className="mt-6">*/}
            {/*    <ScheduleTab/>*/}
            {/*</TabsContent>*/}
        </Tabs>
    );
}

function Stat({
                  label,
                  value,
                  icon: Icon,
                  className,
              }: {
    label: string;
    value: string | number;
    icon: React.ElementType;
    className?: string;
}) {
    return (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                    <Icon className="h-4 w-4"/> {label}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className={cn("text-2xl font-semibold", className)}>{value}</div>
            </CardContent>
        </Card>
    );
}

function InfoFx({label, value}: { label: string; value: React.ReactNode }) {
    return (
        <div className="space-y-1">
            <div className="text-muted-foreground">{label}</div>
            <div className="font-medium">{value}</div>
        </div>
    );
}

function OverviewTab({teacher, orgId}: { teacher: TeacherInfo, orgId?: string }) {
    const {id} = teacher

    const {data: teacherClasses} = useQuery({
        queryKey: ['allClasses', orgId, id, 'teacher-classes'],
        queryFn: () => getTeacherClasses(id),
        enabled: !!orgId,
        staleTime: Infinity
    })

    const years = Math.max(
        0,
        new Date().getFullYear() - new Date(teacher.hireDate).getFullYear()
    );
    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="space-y-6 lg:col-span-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Building2 className="h-5 w-5"/> Teacher & School Details
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <InfoFx
                            label="Full Name"
                            value={capitalizeFirstLetter(teacher?.name)}
                        />
                        <InfoFx
                            label="Gender"
                            value={capitalizeFirstLetter(teacher?.gender)}
                        />
                        <InfoFx
                            label="Date of Birth"
                            value={teacher?.dateOfBirth ? formatDate(new Date(teacher?.dateOfBirth)) : ""}
                        />

                        <InfoFx
                            label="Department"
                            value={capitalizeFirstLetter(teacher?.department)}
                        />

                        <InfoFx
                            label="Department Head"
                            value={teacher?.headOfDept ? capitalizeFirstLetter(teacher?.headOfDept) : "Not-Assigned"}
                        />
                        <InfoFx
                            label="Classes"
                            value={
                                Array.isArray(teacherClasses)
                                    ? teacherClasses
                                        .map(c => capitalizeFirstLetter(c.name))
                                        .join(", ")
                                    : ""
                            }
                        />
                        {teacher?.isClassHead && (
                            <InfoFx
                                label="Class Head For"
                                value={capitalizeFirstLetter(teacher?.headOfClass)}
                            />
                        )}
                        <InfoFx
                            label="Hire Date"
                            value={teacher?.hireDate ? formatDate(new Date(teacher?.hireDate)) : ""}
                        />
                    </CardContent>
                </Card>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:col-span-2">
                <div className="space-y-4">
                    <Stat label="Years of Service" value={years} icon={CheckCircle2}/>
                    <Stat label="Subjects" value={teacher?.subjectCount} icon={BookOpen}/>
                </div>
                <div className="space-y-4">
                    <Stat label="Classes" value={teacherClasses?.length ?? 0} icon={Users}/>
                    <Stat label="Department" value={capitalizeFirstLetter(teacher.department)} icon={Building2}/>
                </div>
            </div>

        </div>
    );
}


function SubjectsTab({id, orgId}: { id: string, orgId?: string }) {
    const {data: teacherSubjects, isPending: loadingTeacherSubjects} = useQuery({
        queryKey: ['subjects', orgId, id, 'teacher-subjects'],
        queryFn: () => getTeacherSubjects(id),
        enabled: !!orgId,
        staleTime: Infinity
    })

    return (
        <Card>
            <CardHeader>
                <CardTitle>Subjects Taught</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Subject</TableHead>
                            <TableHead>Class</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loadingTeacherSubjects ? (
                            <ClassSubjectsSkeleton/>
                        ) : (
                            teacherSubjects?.length ? (
                                teacherSubjects.map((s) => (
                                    <TableRow key={s.id}>
                                        <TableCell>{capitalizeFirstLetter(s.name)}</TableCell>
                                        <TableCell>
                                            {Array.isArray(s.classes)
                                                ? s.classes.map((cls) => capitalizeFirstLetter(cls.name)).join(", ")
                                                : capitalizeFirstLetter(s.classes)
                                            }
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={2}
                                        className="text-center"
                                    >
                                        No Subject Data
                                    </TableCell>
                                </TableRow>
                            )
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

function ResumeTab({id, teacherName}: {
    id: string, teacherName?: string
}) {
    return (
        <ResumePreview
            id={id}
            name={teacherName}
        />
    );
}

// function ScheduleTab() {
//     // const days: Array<ScheduleEntry["day"]> = ["Mon", "Tue", "Wed", "Thu", "Fri"];
//     const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
//     const schedule = [
//         {
//             id: 1,
//             day: "Mon",
//             startTime: "12:00PM",
//             endTime: "2:00PM",
//             subject: "physics",
//             class: "7-a",
//         },
//         {
//             id: 2,
//             day: "Tue",
//             startTime: "8:00AM",
//             endTime: "10:00AM",
//             subject: "chemistry",
//             class: "7-a",
//         },
//         {
//             id: 3,
//             day: "Wed",
//             startTime: "8:00AM",
//             endTime: "10:00AM",
//             subject: "chemistry",
//             class: "7-a",
//         },
//         {
//             id: 4,
//             day: "Thu",
//             startTime: "12:00PM",
//             endTime: "2:00PM",
//             subject: "physics",
//             class: "7-a",
//         },
//         {
//             id: 5,
//             day: "Fri",
//             startTime: "8:00AM",
//             endTime: "10:00AM",
//             subject: "chemistry",
//             class: "7-a",
//         },
//         {
//             id: 6,
//             day: "Thu",
//             startTime: "12:00PM",
//             endTime: "2:00PM",
//             subject: "physics",
//             class: "7-a",
//         },
//         {
//             id: 7,
//             day: "Fri",
//             startTime: "8:00AM",
//             endTime: "10:00AM",
//             subject: "chemistry",
//             class: "7-a",
//         },
//         {
//             id: 8,
//             day: "Fri",
//             startTime: "8:00AM",
//             endTime: "10:00AM",
//             subject: "chemistry",
//             class: "7-a",
//         },
//         {
//             id: 9,
//             day: "Mon",
//             startTime: "12:00PM",
//             endTime: "2:00PM",
//             subject: "physics",
//             class: "7-a",
//         },
//         {
//             id: 10,
//             day: "Mon",
//             startTime: "8:00AM",
//             endTime: "10:00AM",
//             subject: "chemistry",
//             class: "7-a",
//         },
//         {
//             id: 11,
//             day: "Mon",
//             startTime: "8:00AM",
//             endTime: "10:00AM",
//             subject: "chemistry",
//             class: "7-a",
//         },
//     ]
//     return (
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 w-fit">
//             {days.map((d) => (
//                 <Card key={d}>
//                     <CardHeader className="pb-2">
//                         <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
//                             <>
//                                 <Badge
//                                     variant="secondary"
//                                     className="bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-100 mb-2"
//                                 >
//                                     {d}
//                                 </Badge>
//                             </>
//                         </CardTitle>
//                     </CardHeader>
//                     <CardContent className="space-y-2">
//                         {schedule
//                             .filter((s) => s.day === d)
//                             .map((s) => (
//                                 <div key={s.id} className="rounded-md border p-2 space-y-2">
//                                     <div
//                                         className="text-sm font-medium">{capitalizeFirstLetter(s.subject)}</div>
//                                     <div className="text-xs text-muted-foreground">
//                                         <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
//                                             <Clock className="h-4 w-4 mr-1"/>
//                                             <span>{s.startTime} → {s.endTime}</span>
//                                         </div>
//                                         <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
//                                             <MapPin className="h-4 w-4 mr-1"/>
//                                             <span>Class {s.class}</span>
//                                         </div>
//                                     </div>
//                                 </div>
//                             ))}
//                         {schedule.filter((s) => s.day === d).length === 0 && (
//                             <div className="text-sm text-muted-foreground">No sessions</div>
//                         )}
//                     </CardContent>
//                 </Card>
//             ))}
//
//             {/*{days.map((d) => (*/}
//             {/*    <div key={d}>*/}
//             {/*        {schedule*/}
//             {/*            .filter((s) => s.day === d)*/}
//             {/*            .map((s) => (*/}
//             {/*                <div key={s.id}>*/}
//             {/*                    <ScheduleCards day={s.day} location={s.class} startTime={s.startTime}*/}
//             {/*                                   endTime={s.endTime} subject={s.subject}/>*/}
//             {/*                </div>*/}
//             {/*            ))}*/}
//             {/*        {schedule.filter((s) => s.day === d).length === 0 && (*/}
//             {/*            <div className="text-sm text-muted-foreground">No sessions</div>*/}
//             {/*        )}*/}
//             {/*    </div>*/}
//             {/*))}*/}
//         </div>
//     );
// }
