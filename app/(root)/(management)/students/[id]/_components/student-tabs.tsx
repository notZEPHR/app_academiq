"use client";

import React, {useState} from "react";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {
    BookOpen,
    Building2,
    CheckCircle2,
    ClipboardList,
    Clock,
    GraduationCap,
    NotebookPen,
    Send,
    UserCircle2,
    XCircle,
} from "lucide-react";
import {capitalizeFirstLetter, cn, formatUserNida, getAttendanceUI, initials, isRole} from "@/lib/utils";
import {
    AttendanceStatsSkeleton,
    BehaviourNotesSkeleton,
    ClassSubjectsSkeleton,
    GuardiansSkeleton
} from "@/components/global-skeletons";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {Grades, NoteType, ResultsEntry, StudentInfo} from "@/types/utils";
import {
    getActiveUserRole,
    getClassSubjects,
    getStudentAttendance,
    getStudentBehaviourNotes,
    getStudentGuardians,
    getStudentRecentResults,
} from "@/lib/actions/db-queries";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import RecentResultsTable from "@/app/(root)/(management)/students/[id]/_components/recent-results-table";
import {getGradeBadgeConfig} from "@/constants/utils";
import {Badge} from "@/components/ui/badge";
import {Separator} from "@/components/ui/separator";
import {Button} from "@/components/ui/button";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {Dialog, DialogContent, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {Textarea} from "@/components/ui/textarea";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {toast} from "sonner";
import {addBehaviourNote} from "@/lib/actions/user-actions";
import {useRouter} from "next/navigation";
import {useNetwork} from "@/components/providers/network-provider";
import {useAuthStore} from "@/lib/store/auth-store";
import {Role} from "@/lib/sidebar-data";
import {useOrganization} from "@/components/providers/organization-provider";

export type StudentTabsProps = {
    student: StudentInfo;
};

function StatusBadge({grade}: { grade: Grades }) {
    const config = getGradeBadgeConfig(grade);
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

export function StudentTabs(student: StudentTabsProps) {
    const userId = useAuthStore((state) => state.user?.id)
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id
    const {data: results, isPending: loadingResults} = useQuery({
        queryKey: ['results', orgId, 'recent-results', student.student.id],
        queryFn: () => getStudentRecentResults(student.student.id),
        staleTime: 7 * 24 * 60 * 60 * 1000,
        enabled: !!orgId,
    })

    const {data: role} = useQuery({
        queryKey: ["user_role", orgId, userId],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!userId && !!orgId,
    })
    const user_role: Role = isRole(role) ? role : "user"

    const studentResults = results ?? []
    const averageScore = studentResults[0]?.averageScore ?? 0
    const averageGrade = studentResults[0]?.averageGrade as Grades ?? ""
    const classPosition = studentResults[0]?.classPosition ?? 0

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
                    orgId={orgId}
                    student={student.student}
                    averageScore={averageScore}
                    role={user_role}
                />
            </TabsContent>

            <TabsContent value="subjects" className="mt-6">
                <SubjectsTab classId={student.student.classId} orgId={orgId}/>
            </TabsContent>
            <TabsContent value="performance" className="mt-6">
                <PerformanceTab
                    studentId={student.student.id}
                    studentResults={studentResults}
                    loadingResults={loadingResults}
                    classPosition={classPosition}
                    averageGrade={averageGrade}
                    orgId={orgId}
                />
            </TabsContent>

            <TabsContent value="guardians" className="mt-6">
                <GuardiansTab studentId={student.student.id} role={user_role} orgId={orgId}/>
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


function OverviewTab({student, averageScore, role, orgId}: {
    student: StudentInfo,
    averageScore: number
    role: Role
    orgId?: string
}) {
    const {isOnline} = useNetwork();
    const queryClient = useQueryClient();
    const [noteState, setNoteState] = useState<{
        student: string | null;
        note: string
        type: NoteType
    }>({
        student: null,
        note: "",
        type: "neutral"
    });
    const [openNoteEditor, setOpenNoteEditor] = useState(false);
    const isAllowed = role === "admin" || role === "teacher"

    const {data: behaviourNotes, isPending: loadingBehaviourNotes} = useQuery({
        queryKey: ['behavior-notes', orgId, 'student-behavior-notes', student.id],
        queryFn: () => getStudentBehaviourNotes(student.id),
        staleTime: 24 * 60 * 60 * 1000,
        enabled: !!orgId,
    })

    const {mutate: addNote, isPending: addingNote} = useMutation({
        mutationKey: ['add-behavior-note', orgId, student.id],
        mutationFn: addBehaviourNote,
        onSuccess: () => {
            toast.success("Note added successfully");
            setNoteState({
                student: null,
                note: "",
                type: "neutral"
            });
            setOpenNoteEditor(false);
            queryClient.invalidateQueries({queryKey: ['behavior-notes', orgId, 'student-behavior-notes', student.id]});
        },
        onError: (error) => {
            console.error("Error adding note:", error);
            toast.error("Failed to add note");
        }
    })

    const saveNote = async () => {
        if (!noteState.note.trim() || !noteState.student) return;
        const data = {
            studentId: noteState.student,
            note: noteState.note,
            type: noteState.type
        }
        addNote(data)
    };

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
                            value={capitalizeFirstLetter(student.name)}
                        />
                        <Info
                            label="Gender"
                            value={capitalizeFirstLetter(student.gender)}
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
                            value={capitalizeFirstLetter(student.class)}
                        />
                        <Info
                            label="Class Teacher"
                            value={capitalizeFirstLetter(student.classTeacher)}
                        />
                        <Info
                            label="Enrollment Date"
                            value={new Date(student.enrollmentDate).toLocaleDateString()}
                        />
                        {/*<Info*/}
                        {/*    label="Academic Status"*/}
                        {/*    value={*/}
                        {/*        <Badge className={status.className}>*/}
                        {/*            {capitalizeFirstLetter(student.status)}*/}
                        {/*        </Badge>*/}
                        {/*    }*/}
                        {/*/>*/}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <div>Behavior Notes</div>
                            {isAllowed && (
                                <Button
                                    className="auth-btn"
                                    onClick={() => {
                                        setNoteState(prev => ({...prev, student: student.id}));
                                        setOpenNoteEditor(true);
                                    }}
                                    disabled={!isOnline || !isAllowed}
                                >
                                    {!isOnline ? (
                                        <p className="text-xs text-yellow-600 font-medium">
                                            Network error
                                        </p>
                                    ) : (
                                        <>
                                            <NotebookPen className="mr-2 h-4 w-4"/> Add note
                                        </>
                                    )}
                                </Button>
                            )}
                        </CardTitle>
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

            <Dialog
                open={openNoteEditor}
                onOpenChange={(open) => {
                    setOpenNoteEditor(open);
                    if (!open) {
                        setNoteState(prev => ({...prev, student: null}));
                    }
                }}
            >
                <DialogContent
                    className="rounded-lg p-6 max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add note
                            for {capitalizeFirstLetter(student.name)}</DialogTitle>
                    </DialogHeader>

                    <Textarea
                        value={noteState.note}
                        onChange={(e) => setNoteState((prev) => ({
                            ...prev,
                            note: e.target.value
                        }))}
                        placeholder="Enter note..."
                        className="min-h-[120px]"
                        disabled={addingNote}
                    />

                    <div
                        className="flex justify-between gap-5 mt-2">
                        <Select
                            value={noteState.type}
                            onValueChange={(val) =>
                                setNoteState(prev => ({
                                    ...prev,
                                    type: val as "positive" | "neutral" | "warning"
                                }))
                            }
                            disabled={addingNote}
                        >
                            <SelectTrigger
                                id="attendance-trigger"
                                className="w-fit cursor-pointer">
                                <SelectValue
                                    placeholder="Note type"/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem
                                    value="positive" className="cursor-pointer">Positive</SelectItem>
                                <SelectItem
                                    value="neutral" className="cursor-pointer">Neutral</SelectItem>
                                <SelectItem
                                    value="warning" className="cursor-pointer">Warning</SelectItem>
                            </SelectContent>
                        </Select>

                        <div
                            className="flex justify-end gap-2">
                            <Button
                                variant="outline"
                                onClick={() => setOpenNoteEditor(false)}
                                className="cursor-pointer"
                                disabled={addingNote}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={() => {
                                    saveNote();
                                }}
                                className="cursor-pointer"
                                disabled={addingNote}
                            >
                                Save Note
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <div className="space-y-6">
                <Stat
                    label="Average Score"
                    value={averageScore === null ? 0 : `${averageScore}%`}
                    icon={GraduationCap}/>
                <Stat
                    label="Attendance Rate"
                    value={student.attendanceRate === null ? 0 : `${student.attendanceRate}%`}
                    icon={CheckCircle2}
                />
                {/*{role === 'admin' && (*/}
                {/*    <Card>*/}
                {/*        <CardHeader>*/}
                {/*            <CardTitle>Quick Actions</CardTitle>*/}
                {/*        </CardHeader>*/}
                {/*        <CardContent className="flex flex-col gap-2">*/}
                {/*            <Button variant="secondary">Send Message</Button>*/}
                {/*            <Button variant="outline" className="cursor-pointer">*/}
                {/*                Add Note*/}
                {/*            </Button>*/}
                {/*            <Button className="cursor-pointer">Record Attendance</Button>*/}
                {/*        </CardContent>*/}
                {/*    </Card>*/}
                {/*)}*/}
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

function SubjectsTab({classId, orgId}: { classId: string, orgId?: string }) {
    const {data: subjects, isPending: loadingSubjects} = useQuery({
        queryKey: ['subjects', orgId, 'student-subjects', classId],
        queryFn: () => getClassSubjects(classId),
        staleTime: 7 * 24 * 60 * 60 * 1000,
        enabled: !!orgId,
    })

    return (
        <Card>
            <CardHeader className="flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5"/>
                    Subjects
                </CardTitle>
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
                                            <TableCell>{capitalizeFirstLetter(s.name)}</TableCell>
                                            <TableCell>
                                                {Array.isArray(s.teachers)
                                                    ? s.teachers.map((t) => capitalizeFirstLetter(t.name)).join(", ")
                                                    : capitalizeFirstLetter(s.teachers)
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
                </div>
            </CardContent>
        </Card>
    );
}

function PerformanceTab({studentId, studentResults, loadingResults, classPosition, averageGrade, orgId}: {
    studentId: string,
    studentResults: ResultsEntry[],
    loadingResults: boolean
    classPosition: number,
    averageGrade?: Grades
    orgId?: string
}) {

    const {data: attendanceData, isPending: loadingAttendance} = useQuery({
        queryKey: ['attendance', orgId, 'student-attendance', studentId],
        queryFn: () => getStudentAttendance(studentId),
        staleTime: 7 * 24 * 60 * 60 * 1000,
        enabled: !!orgId,
    })

    const attendance = attendanceData?.[0]
    const present = attendance?.present ?? 0
    const absent = attendance?.absent ?? 0
    const late = attendance?.late ?? 0
    const total = attendance?.total ?? 0
    const rate = total === 0 ? 0 : Math.round((present / total) * 100)

    const attendanceUI = getAttendanceUI(rate)

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 justify-between">
                        <div className="flex gap-2 items-center">
                            <ClipboardList className="h-5 w-5"/> Recent Results
                        </div>
                        {studentResults.length > 0 && (
                            <div className="flex items-center gap-2 text-sm">
                                <span>Position: {classPosition}</span>
                                <span>Average Grade: {averageGrade ? <StatusBadge grade={averageGrade}/> : "N/A"}</span>
                            </div>
                        )}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <RecentResultsTable
                        studentResults={studentResults}
                        loadingResults={loadingResults}
                    />

                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5"/> Attendance
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {loadingAttendance ? (
                        <AttendanceStatsSkeleton/>
                    ) : (
                        <>
                            <div className="grid grid-cols-3 gap-3 text-center">
                                <MiniStat
                                    label="Present"
                                    value={present}
                                    icon={<CheckCircle2 className="h-4 w-4 text-emerald-500"/>}
                                />
                                <MiniStat
                                    label="Absent"
                                    value={absent}
                                    icon={<XCircle className="h-4 w-4 text-rose-500"/>}
                                />
                                <MiniStat
                                    label="Late"
                                    value={late}
                                    icon={<Clock className="h-4 w-4 text-amber-500"/>}
                                />
                            </div>

                            <div>
                                <div className="mb-2 text-sm text-muted-foreground">
                                    Attendance Rate
                                </div>
                                <div className="h-2 w-full rounded bg-muted">
                                    <div
                                        role="progressbar"
                                        aria-valuenow={attendanceUI.rate}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                        className={cn("h-2 rounded transition-all duration-300",
                                            attendanceUI.bgClass)}
                                        style={{width: `${Math.max(attendanceUI.rate, 4)}%`}}
                                    />
                                </div>
                                <div className="mt-1 text-xs text-muted-foreground">
                                    <span className={attendanceUI.textClass}>
                                        {attendanceUI.label}
                                    </span> {" "}
                                    • {attendanceUI.rate}% of {total} {total === 1 ? "day" : "days"}
                                </div>
                            </div>
                        </>
                    )}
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

function GuardiansTab({studentId, role, orgId}: { studentId: string, role: Role, orgId?: string }) {
    const {data: guardians, isPending: loadingGuardians} = useQuery({
        queryKey: ['guardians', orgId, 'student-guardians', studentId],
        queryFn: () => getStudentGuardians(studentId),
        staleTime: Infinity,
        enabled: !!orgId,
    })

    const router = useRouter()

    const handleSendMessage = (id: string) => {
        router.push(`/messages?recipient=${encodeURIComponent(id)}`)
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {loadingGuardians ? (
                <GuardiansSkeleton/>
            ) : (
                guardians?.length ? (
                    <TooltipProvider>
                        {
                            guardians.map((g) => (
                                <Card
                                    key={g.id}
                                    className="rounded-3xl cursor-pointer0"
                                >
                                    <CardHeader className="space-y-5">
                                        <CardTitle className="flex items-center gap-3">
                                            <Avatar className="h-9 w-9">
                                                <AvatarImage src={g.image} alt={g.name}/>
                                                <AvatarFallback>{initials(g.name)}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <div
                                                    className="text-base font-semibold">{capitalizeFirstLetter(g.name)}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {capitalizeFirstLetter(g.relationship)}
                                                </div>
                                            </div>
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div
                                            className="space-y-2 text-sm h-[150px] mt-4">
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
                                                    <span
                                                        className="font-medium">{capitalizeFirstLetter(g.address)}</span>
                                                </div>
                                            )}
                                            <div>
                                                <span className="text-muted-foreground">Nida:</span>{" "}
                                                <span className="font-medium">{formatUserNida(g.nida)}</span>
                                            </div>
                                            <Separator/>
                                            {role === 'admin' && (
                                                <div className="flex gap-2">
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <Button
                                                                onClick={() => handleSendMessage(g.id)}
                                                                size="sm"
                                                                variant="outline"
                                                                className="cursor-pointer"
                                                                disabled={!g.phone || role !== 'admin'}
                                                            >
                                                                <Send/>
                                                            </Button>
                                                        </TooltipTrigger>
                                                        <TooltipContent>Send Message</TooltipContent>
                                                    </Tooltip>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        }
                    </TooltipProvider>
                ) : (
                    <div className="text-center text-muted-foreground col-span-full">
                        No Guardians data
                    </div>
                )
            )}
        </div>
    );
}
