"use client";

import React from "react";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {cn} from "@/lib/utils";
import {BookOpen, Building2, CheckCircle2, Clock, FileSpreadsheet, Info, Users} from "lucide-react";
import type {ScheduleEntry, TeacherClass, TeacherNote, TeacherProfile, TeacherSubject,} from "./mock-data";
import dynamic from "next/dynamic";

const ResumePreview = dynamic(() => import("./resume-preview"), {ssr: false})

export type TeacherTabsProps = {
    teacher: TeacherProfile;
    subjects: TeacherSubject[];
    classes: TeacherClass[];
    schedule: ScheduleEntry[];
    notes: TeacherNote[];
};

export function TeacherTabs(props: TeacherTabsProps) {
    const {teacher, subjects, classes, schedule} = props;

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
                    <TabsTrigger value="schedule" className="gap-2">
                        <Clock className="h-4 w-4"/>
                        <span className="tabs-text">Schedule</span>
                    </TabsTrigger>
                </TabsList>
            </div>

            <TabsContent value="overview" className="mt-6">
                <OverviewTab teacher={teacher} subjects={subjects} classes={classes}/>
            </TabsContent>

            <TabsContent value="subjects" className="mt-6">
                <SubjectsTab subjects={subjects}/>
            </TabsContent>

            <TabsContent value="resume" className="mt-6">
                <ResumeTab resume={teacher.resume}/>
            </TabsContent>

            <TabsContent value="schedule" className="mt-6">
                <ScheduleTab schedule={schedule}/>
            </TabsContent>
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

function OverviewTab({
                         teacher,
                         subjects,
                         classes,
                     }: {
    teacher: TeacherProfile;
    subjects: TeacherSubject[];
    classes: TeacherClass[];
}) {
    const years = Math.max(
        0,
        new Date().getFullYear() - new Date(teacher.hireDate).getFullYear()
    );
    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <Stat label="Years of Service" value={years} icon={CheckCircle2}/>
            <Stat label="Subjects" value={subjects.length} icon={BookOpen}/>
            <Stat label="Classes" value={classes.length} icon={Users}/>
            <Stat label="Department" value={teacher.department} icon={Building2}/>
        </div>
    );
}

function SubjectsTab({subjects}: { subjects: TeacherSubject[] }) {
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
                            <TableHead>Room</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {subjects.map((s) => (
                            <TableRow key={s.name}>
                                <TableCell>{s.name}</TableCell>
                                <TableCell>{s.class}</TableCell>
                                <TableCell>{s.room}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

function ResumeTab({resume}: { resume: string }) {
    return (
        <ResumePreview resume={resume}/>
    );
}

function ScheduleTab({schedule}: { schedule: ScheduleEntry[] }) {
    const days: Array<ScheduleEntry["day"]> = ["Mon", "Tue", "Wed", "Thu", "Fri"];
    return (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {days.map((d) => (
                <Card key={d}>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                            <Clock className="h-4 w-4"/> {d}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {schedule
                            .filter((s) => s.day === d)
                            .map((s) => (
                                <div key={s.id} className="rounded-md border p-2">
                                    <div className="text-sm font-medium">{s.subject}</div>
                                    <div className="text-xs text-muted-foreground">
                                        {s.time} • {s.class} • Room {s.room}
                                    </div>
                                </div>
                            ))}
                        {schedule.filter((s) => s.day === d).length === 0 && (
                            <div className="text-sm text-muted-foreground">No sessions</div>
                        )}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
