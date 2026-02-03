"use client";

import React from "react";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {Avatar, AvatarFallback} from "@/components/ui/avatar";
import {Skeleton} from "@/components/ui/skeleton";
import {
    BookOpen,
    Building2,
    CheckCircle2,
    ClipboardList,
    Clock,
    GraduationCap,
    UserCircle2,
    XCircle,
} from "lucide-react";
import type {AttendanceSummary, GradeEntry, StudentGuardian,} from "./mock-data";
import {cn} from "@/lib/utils";
import {useAuthStore} from "@/lib/store/auth-store";
import {BehaviourNotesSkeleton, ClassSubjectsSkeleton} from "@/components/global-skeletons";
import {useQuery} from "@tanstack/react-query";
import {StudentInfo} from "@/types/utils";
import {getClassSubjects, getStudentBehaviourNotes} from "@/lib/actions/db-queries";

export type StudentTabsProps = {
    student: StudentInfo;
};

export function StudentTabs(student: StudentTabsProps) {

    return (
        <Tabs defaultValue="overview" className="w-full">
            <div className="flex items-center justify-between">
                <TabsList className="flex-wrap tabs">
                    <TabsTrigger value="overview" className="gap-2 cursor-pointer">
                        <GraduationCap className="h-4 w-4"/>
                        <span className="tabs-text">Overview</span>
                    </TabsTrigger>
                    <TabsTrigger value="subjects" className="gap-2 cursor-pointer">
                        <BookOpen className="h-4 w-4"/>
                        <span className="tabs-text">Subjects</span>
                    </TabsTrigger>
                    <TabsTrigger value="performance" className="gap-2 cursor-pointer">
                        <ClipboardList className="h-4 w-4"/>
                        <span className="tabs-text">Performance</span>
                    </TabsTrigger>
                    <TabsTrigger value="guardians" className="gap-2 cursor-pointer">
                        <UserCircle2 className="h-4 w-4"/>
                        <span className="tabs-text">Guardians</span>
                    </TabsTrigger>
                </TabsList>
            </div>

            <TabsContent value="overview" className="mt-6">
                <OverviewTab
                    student={student.student}
                />
            </TabsContent>

            <TabsContent value="subjects" className="mt-6">
                <SubjectsTab classId={student.student.classId}/>
            </TabsContent>
            {/*<TabsContent value="performance" className="mt-6">*/}
            {/*    <PerformanceTab attendance={attendance} grades={grades}/>*/}
            {/*</TabsContent>*/}

            {/*<TabsContent value="guardians" className="mt-6">*/}
            {/*    <GuardiansTab guardians={guardians}/>*/}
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
    value: React.ReactNode;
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

function OverviewTab({student}: { student: StudentInfo }) {

    const role = useAuthStore((state) => state.user?.userRole)

    const {data: behaviourNotes, isPending: loadingBehaviourNotes} = useQuery({
        queryKey: ['behavior-notes', student.id],
        queryFn: () => getStudentBehaviourNotes(student.id),
        staleTime: 24 * 60 * 60 * 1000
    })

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-6 lg:col-span-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Building2 className="h-5 w-5"/> Student & School Details
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <Info
                            label="Full Name"
                            value={student.name}
                        />
                        <Info
                            label="Gender"
                            value={student.gender}
                        />
                        <Info
                            label="Date of Birth"
                            value={new Date(student.dateOfBirth).toLocaleDateString()}
                        />
                        <Info
                            label="Admission No."
                            value={student.admissionNumber}
                        />
                        <Info
                            label="Class"
                            value={student.class}
                        />
                        <Info
                            label="Class Teacher"
                            value={student.classTeacher}
                        />
                        <Info
                            label="Enrollment Date"
                            value={new Date(student.enrollmentDate).toLocaleDateString()}
                        />
                        <Info
                            label="Academic Status"
                            value={<Badge>{student.status}</Badge>}
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Behavior Notes</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {loadingBehaviourNotes
                            ? (
                                <BehaviourNotesSkeleton/>
                            )
                            : (
                                <>
                                    {behaviourNotes?.length ? (
                                        behaviourNotes.map((b) => (
                                            <div key={b.id} className="flex items-start gap-3">
                                                <div
                                                    className={cn(
                                                        "mt-1 h-2 w-2 rounded-full",
                                                        b.type === "positive"
                                                            ? "bg-emerald-500"
                                                            : b.type === "warning"
                                                                ? "bg-rose-500"
                                                                : "bg-gray-400"
                                                    )}
                                                />
                                                <div>
                                                    <div className="text-sm font-medium">
                                                        {new Date(b.date).toLocaleDateString()}
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {b.note}
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-sm text-muted-foreground">
                                            No behavior notes recorded.
                                        </div>
                                    )}
                                </>
                            )
                        }
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                <Stat
                    label="Average Grade"
                    value={student.averageGrade === null ? 0 : `${student.averageGrade}%`}
                    icon={GraduationCap}/>
                <Stat
                    label="Attendance Rate"
                    value={student.attendanceRate === null ? 0 : `${student.attendanceRate}%`}
                    icon={CheckCircle2}
                />
                {role === 'admin' && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Quick Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-2">
                            {/*<Button variant="secondary">Send Message</Button>*/}
                            <Button variant="outline" className="cursor-pointer">
                                Add Note
                            </Button>
                            <Button className="cursor-pointer">Record Attendance</Button>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}

function Info({label, value}: { label: string; value: React.ReactNode }) {
    return (
        <div className="space-y-1">
            <div className="text-muted-foreground">{label}</div>
            <div className="font-medium">{value}</div>
        </div>
    );
}

function SubjectsTab({classId}: { classId: string }) {
    const {data: subjects, isPending: loadingSubjects} = useQuery({
        queryKey: ['student-subjects', classId],
        queryFn: () => getClassSubjects(classId),
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    return (
        <Card>
            <CardHeader className="flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5"/>
                    Subjects
                </CardTitle>
                <Button size="sm" variant="outline" className="cursor-pointer">
                    Add Subject
                </Button>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Teacher</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loadingSubjects ? (
                                <ClassSubjectsSkeleton/>
                            ) : (
                                subjects?.length ? (
                                    subjects.map((s) => (
                                        <TableRow key={s.id}>
                                            <TableCell>{s.name}</TableCell>
                                            <TableCell>{s.teacher}</TableCell>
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
                </div>
            </CardContent>
        </Card>
    );
}

function PerformanceTab({
                            attendance,
                            grades,
                        }: {
    attendance: AttendanceSummary;
    grades: GradeEntry[];
}) {
    const rate = attendance.total
        ? Math.round((attendance.present / attendance.total) * 100)
        : 0;
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ClipboardList className="h-5 w-5"/> Recent Grades
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Subject</TableHead>
                                    <TableHead>Assessment</TableHead>
                                    <TableHead>Teacher</TableHead>
                                    <TableHead className="text-right">Score</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {grades.map((g) => (
                                    <TableRow key={g.id}>
                                        <TableCell>{g.subject}</TableCell>
                                        <TableCell>{g.assessment}</TableCell>
                                        <TableCell>{g.teacher}</TableCell>
                                        <TableCell className="text-right font-medium">
                                            {g.score}%
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5"/> Attendance
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-3 text-center">
                        <MiniStat
                            label="Present"
                            value={attendance.present}
                            icon={<CheckCircle2 className="h-4 w-4 text-emerald-500"/>}
                        />
                        <MiniStat
                            label="Absent"
                            value={attendance.absent}
                            icon={<XCircle className="h-4 w-4 text-rose-500"/>}
                        />
                        <MiniStat
                            label="Late"
                            value={attendance.late}
                            icon={<Clock className="h-4 w-4 text-amber-500"/>}
                        />
                    </div>
                    <div>
                        <div className="mb-2 text-sm text-muted-foreground">
                            Attendance Rate
                        </div>
                        <div className="h-2 w-full rounded bg-muted">
                            <div
                                className="h-2 rounded bg-emerald-500"
                                style={{width: `${rate}%`}}
                            />
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                            {rate}% of {attendance.total} days
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

function MiniStat({
                      label,
                      value,
                      icon,
                  }: {
    label: string;
    value: number;
    icon: React.ReactNode;
}) {
    return (
        <div className="rounded-md border p-3">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                {icon} {label}
            </div>
            <div className="mt-1 text-2xl font-semibold">{value}</div>
        </div>
    );
}

function GuardiansTab({guardians}: { guardians: StudentGuardian[] }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {guardians.map((g) => (
                <Card key={g.id}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                                <AvatarFallback>{initials(g.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <div className="text-base font-semibold">{g.name}</div>
                                <div className="text-xs text-muted-foreground">
                                    {g.relationship}
                                </div>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                        <div>
                            <span className="text-muted-foreground">Email:</span>{" "}
                            <span className="font-medium">{g.email}</span>
                        </div>
                        <div>
                            <span className="text-muted-foreground">Phone:</span>{" "}
                            <span className="font-medium">{g.phone}</span>
                        </div>
                        {g.address && (
                            <div>
                                <span className="text-muted-foreground">Address:</span>{" "}
                                <span className="font-medium">{g.address}</span>
                            </div>
                        )}
                        <div>
                            <span className="text-muted-foreground">Nida:</span>{" "}
                            <span className="font-medium">{g.nida}</span>
                        </div>
                        {/*<Separator/>*/}
                        {/*<div className="flex gap-2">*/}
                        {/*    <Button size="sm" variant="secondary">Message</Button>*/}
                        {/*</div>*/}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

function initials(name: string) {
    const parts = name.trim().split(/\s+/);
    return parts
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("");
}

// Optional skeletons (can be used with Suspense in future wiring)
export function SubjectsSkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-6 w-40"/>
            </CardHeader>
            <CardContent>
                <Skeleton className="h-40 w-full"/>
            </CardContent>
        </Card>
    );
}
