import {Skeleton} from "@/components/ui/skeleton";
import {TableCell, TableRow} from "@/components/ui/table";
import {
    Building2,
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    CircleUserRound,
    GraduationCap,
    HandCoins,
    Key,
    NotebookPen,
    Plus,
    Search,
    Settings,
    ShieldBan
} from "lucide-react";
import {RadioGroup, RadioGroupItem} from "@/components/ui/radio-group";
import {Label} from "@/components/ui/label";
import {Avatar, AvatarGroup} from "@/components/ui/avatar";
import {Card, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {Tabs, TabsList, TabsTrigger} from "@/components/ui/tabs";

export const ChartsSkeleton = () => {
    return (
        <div className="grid gap-4 md:grid-cols-2 w-full">
            <Skeleton className="h-[425px] w-full rounded-md"/>
            <Skeleton className="h-[425px] w-full rounded-md"/>
        </div>
    )
}

export const StatsCardsSkeleton = () => {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-[100px] w-full rounded-md"/>
            <Skeleton className="h-[100px] w-full rounded-md"/>
            <Skeleton className="h-[100px] w-full rounded-md"/>
            <Skeleton className="h-[100px] w-full rounded-md"/>
        </div>
    )
}

export const SentMessageSkeleton = () => {
    return (
        <div className="space-y-2">
            {Array.from({length: 4}).map((_, index) => (
                <div
                    key={index}
                    className="flex items-center gap-2 sm:gap-3 rounded-lg p-2 sm:p-3"
                >
                    <AvatarGroup>
                        {Array.from({length: 2}).map((_, index) => (
                            <Skeleton key={index}
                                      className="flex size-12 shrink-0 overflow-hidden rounded-full select-none data-[size=lg]:size-10 data-[size=sm]:size-6"/>
                        ))}
                    </AvatarGroup>
                    <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <div className="text-xs sm:text-sm font-medium truncate">
                                <Skeleton className="h-3 w-[150px] bg-muted-foreground/15"/>
                            </div>
                        </div>
                        <div className="text-xs text-muted-foreground truncate mt-0.5">
                            <Skeleton className="h-3 w-[450px] bg-muted-foreground/15"/>
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                            <Skeleton className="h-3 w-[50px] bg-muted-foreground/15"/>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

export const ReceivedMessageSkeleton = () => {
    return (
        <div className="space-y-2">
            {Array.from({length: 4}).map((_, index) => (
                <div
                    key={index}
                    className="flex items-center gap-2 sm:gap-3 rounded-lg p-2 sm:p-3"
                >
                    <Avatar className="h-12 w-12">
                        <Skeleton key={index}
                                  className="flex size-12 shrink-0 overflow-hidden rounded-full select-none data-[size=lg]:size-10 data-[size=sm]:size-6"/>
                    </Avatar>
                    <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <div className="text-xs sm:text-sm font-medium truncate">
                                <Skeleton className="h-3 w-[150px] bg-muted-foreground/15"/>
                            </div>
                        </div>
                        <div className="text-xs text-muted-foreground truncate mt-0.5">
                            <Skeleton className="h-3 w-[450px] bg-muted-foreground/15"/>
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                            <Skeleton className="h-3 w-[50px] bg-muted-foreground/15"/>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

export const InfoCardsSkeleton = () => {
    return (
        <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-[300px] w-full rounded-md"/>
            <Skeleton className="h-[300px] w-full rounded-md"/>
            <Skeleton className="h-[300px] w-full rounded-md"/>
        </div>
    )
}

export const DashboardSkeleton = () => {
    return (
        <>
            <StatsCardsSkeleton/>
            <ChartsSkeleton/>
            <InfoCardsSkeleton/>
        </>
    )
}

export const TableSkeleton = () => {
    return (
        <Skeleton className="h-[30px] w-full rounded-md"/>
    )
}

export const StudentTabsSkeleton = () => {
    return (
        <div className="space-y-6">
            <Skeleton className="h-[300px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[50px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[300px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[250px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[150px] w-full rounded-md bg-muted-foreground/15"/>
        </div>
    )
}

export const TeacherTabsSkeleton = () => {
    return (
        <div className="space-y-6">
            <Skeleton className="h-[300px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[50px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[300px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[250px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[150px] w-full rounded-md bg-muted-foreground/15"/>
        </div>
    )
}

export const DepartmentTabsSkeleton = () => {
    return (
        <div className="space-y-6">
            <Skeleton className="h-[300px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[50px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[300px] w-full rounded-md bg-muted-foreground/15"/>
            {/*<Skeleton className="h-[250px] w-full rounded-md bg-muted-foreground/15"/>*/}
            {/*<Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>*/}
            {/*<Skeleton className="h-[100px] w-full rounded-md bg-muted-foreground/15"/>*/}
            {/*<Skeleton className="h-[150px] w-full rounded-md bg-muted-foreground/15"/>*/}
        </div>
    )
}

export const BehaviourNotesSkeleton = () => {
    return (
        <div className="flex flex-col gap-5">
            <div className="space-y-2">
                <Skeleton className="h-2.5 w-[100px] rounded-md bg-muted-foreground/15"/>
                <Skeleton className="h-2.5 w-[150px] rounded-md bg-muted-foreground/15"/>
            </div>
            <div className="space-y-2">
                <Skeleton className="h-2.5 w-[100px] rounded-md bg-muted-foreground/15"/>
                <Skeleton className="h-2.5 w-[150px] rounded-md bg-muted-foreground/15"/>
            </div>
            <div className="space-y-2">
                <Skeleton className="h-2.5 w-[100px] rounded-md bg-muted-foreground/15"/>
                <Skeleton className="h-2.5 w-[150px] rounded-md bg-muted-foreground/15"/>
            </div>
        </div>
    )
}

export const ClassSubjectsSkeleton = () => {
    return (
        <>
            {Array.from({length: 5}).map((_, index) => (
                <TableRow key={index}>
                    <TableCell>
                        <Skeleton className="h-4 w-[150px] rounded-md bg-muted-foreground/15"/>
                    </TableCell>
                    <TableCell>
                        <Skeleton className="h-4 w-[150px] rounded-md bg-muted-foreground/15"/>
                    </TableCell>
                </TableRow>
            ))}
        </>
    )
}

export const ClassesSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {
                    Array.from({length: 4}).map((_, index) => (
                        <Skeleton key={index} className="h-[200px] w-full"/>
                    ))
                }
            </div>
        </div>
    )
}

export const ChildrenSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {
                    Array.from({length: 4}).map((_, index) => (
                        <Skeleton key={index} className="h-[200px] w-full"/>
                    ))
                }
            </div>
        </div>
    )
}

export const ExamsSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {
                    Array.from({length: 4}).map((_, index) => (
                        <Skeleton key={index} className="h-[200px] w-full"/>
                    ))
                }
            </div>
        </div>
    )
}

export const AnnouncementsSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {
                    Array.from({length: 4}).map((_, index) => (
                        <Skeleton key={index} className="h-[200px] w-full"/>
                    ))
                }
            </div>
        </div>
    )
}

export const AssignmentsSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {
                    Array.from({length: 4}).map((_, index) => (
                        <Skeleton key={index} className="h-[200px] w-full"/>
                    ))
                }
            </div>
        </div>
    )
}

export const AttendanceStatsSkeleton = () => {
    return (
        <>
            <div className="grid grid-cols-3 gap-3 text-center">
                <Skeleton className="h-20 w-full rounded-md bg-muted-foreground/15"/>
                <Skeleton className="h-20 w-full rounded-md bg-muted-foreground/15"/>
                <Skeleton className="h-20 w-full rounded-md bg-muted-foreground/15"/>
            </div>
            <div>
                <div className="mb-2 text-sm text-muted-foreground">
                    Attendance Rate
                </div>
                <div className="h-2.5 w-full rounded bg-muted-foreground/15">
                    <Skeleton/>
                </div>
                <div className="mt-2 text-xs text-muted-foreground">
                    <Skeleton className="h-2.5 w-[150px] rounded-md bg-muted-foreground/15"/>
                </div>
            </div>
        </>
    )
}

export const GuardiansSkeleton = () => {
    return (
        <>
            <Skeleton className="h-[220px] w-full rounded-md bg-muted-foreground/15"/>
            <Skeleton className="h-[220px] w-full rounded-md bg-muted-foreground/15"/>
        </>
    )
}

export const AttendanceNamesSkeleton = () => {
    return (
        <>
            {Array.from({length: 8}).map((_, index) => (
                <div
                    key={index}
                    className="flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                    <div className="flex items-center gap-5">
                        <NotebookPen className="h-4 w-4"/>
                        <Skeleton className="h-8 w-[400px] rounded-md bg-muted-foreground/15"/>
                    </div>

                    <RadioGroup className="flex flex-wrap items-center gap-4 sm:justify-end" disabled>
                        <div
                            className="flex items-center gap-2">
                            <RadioGroupItem value="" disabled/>
                            <Label>
                                Present
                            </Label>
                        </div>

                        <div
                            className="flex items-center gap-2">
                            <RadioGroupItem value="" disabled/>
                            <Label>
                                Absent
                            </Label>
                        </div>
                    </RadioGroup>
                </div>
            ))}
        </>
    )
}

export const StudentPageSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Students</h1>
                    <p className="text-muted-foreground">
                        Manage all students in your school
                    </p>
                </div>
            </div>
            <Card>
                <div className="w-full space-y-4 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Show</span>
                            <Select value="5" disabled>
                                <SelectTrigger className="h-8 w-16">
                                    <SelectValue/>
                                </SelectTrigger>
                                <SelectContent>
                                    {[5, 10, 20].map((size) => (
                                        <SelectItem key={size} value={String(size)}>
                                            {size}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <span className="text-sm text-muted-foreground">entries</span>
                        </div>
                        <Input
                            placeholder="Search..."
                            className="h-8 w-full sm:w-64"
                        />
                    </div>
                    <Skeleton className="h-[500px] w-full"/>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing 1 to 1 of 1 entries
                        </p>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronLeft className="h-4 w-4"/>
                                <span className="sr-only">Previous page</span>
                            </Button>
                            <Button
                                size="icon"
                                className="h-8 w-8"
                            >
                                1
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronRight className="h-4 w-4"/>
                                <span className="sr-only">Next page</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    )
}

export const TeacherPageSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Teachers</h1>
                    <Skeleton className="h-4 w-[250px]"/>
                </div>
                <Button disabled>
                    <Plus className="h-4 w-4"/>
                    <span className="action-btn">Add Teacher</span>
                </Button>
            </div>
            <Card>
                <div className="w-full space-y-4 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Show</span>
                            <Select value="5" disabled>
                                <SelectTrigger className="h-8 w-16">
                                    <SelectValue/>
                                </SelectTrigger>
                                <SelectContent>
                                    {[5, 10, 20].map((size) => (
                                        <SelectItem key={size} value={String(size)}>
                                            {size}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <span className="text-sm text-muted-foreground">entries</span>
                        </div>
                        <Input
                            placeholder="Search..."
                            className="h-8 w-full sm:w-64"
                        />
                    </div>
                    <Skeleton className="h-[500px] w-full"/>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing 1 to 1 of 1 entries
                        </p>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronLeft className="h-4 w-4"/>
                                <span className="sr-only">Previous page</span>
                            </Button>
                            <Button
                                size="icon"
                                className="h-8 w-8"
                            >
                                1
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronRight className="h-4 w-4"/>
                                <span className="sr-only">Next page</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    )
}

export const ApplicationPageSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Applications</h1>
                    <Skeleton className="h-4 w-[250px]"/>
                </div>
                <Button disabled>
                    <Plus className="h-4 w-4"/>
                    <span className="action-btn">Create Application</span>
                </Button>
            </div>
            <Card>
                <div className="w-full space-y-4 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Show</span>
                            <Select value="5" disabled>
                                <SelectTrigger className="h-8 w-16">
                                    <SelectValue/>
                                </SelectTrigger>
                                <SelectContent>
                                    {[5, 10, 20].map((size) => (
                                        <SelectItem key={size} value={String(size)}>
                                            {size}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <span className="text-sm text-muted-foreground">entries</span>
                        </div>
                        <Input
                            placeholder="Search..."
                            className="h-8 w-full sm:w-64"
                        />
                    </div>
                    <Skeleton className="h-[500px] w-full"/>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing 1 to 1 of 1 entries
                        </p>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronLeft className="h-4 w-4"/>
                                <span className="sr-only">Previous page</span>
                            </Button>
                            <Button
                                size="icon"
                                className="h-8 w-8"
                            >
                                1
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronRight className="h-4 w-4"/>
                                <span className="sr-only">Next page</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    )
}

export const DepartmentPageSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Departments</h1>
                    <Skeleton className="h-4 w-[250px]"/>
                </div>
                <Button disabled>
                    <Plus className="h-4 w-4"/>
                    <span className="action-btn">Add Department</span>
                </Button>
            </div>
            <Card>
                <div className="w-full space-y-4 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Show</span>
                            <Select value="5" disabled>
                                <SelectTrigger className="h-8 w-16">
                                    <SelectValue/>
                                </SelectTrigger>
                                <SelectContent>
                                    {[5, 10, 20].map((size) => (
                                        <SelectItem key={size} value={String(size)}>
                                            {size}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <span className="text-sm text-muted-foreground">entries</span>
                        </div>
                        <Input
                            placeholder="Search..."
                            className="h-8 w-full sm:w-64"
                        />
                    </div>
                    <Skeleton className="h-[500px] w-full"/>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing 1 to 1 of 1 entries
                        </p>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronLeft className="h-4 w-4"/>
                                <span className="sr-only">Previous page</span>
                            </Button>
                            <Button
                                size="icon"
                                className="h-8 w-8"
                            >
                                1
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronRight className="h-4 w-4"/>
                                <span className="sr-only">Next page</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    )
}

export const SubjectPageSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Subjects</h1>
                    <Skeleton className="h-4 w-[250px]"/>
                </div>
                <Button disabled>
                    <Plus className="h-4 w-4"/>
                    <span className="action-btn">Add Subject</span>
                </Button>
            </div>
            <Card>
                <div className="w-full space-y-4 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Show</span>
                            <Select value="5" disabled>
                                <SelectTrigger className="h-8 w-16">
                                    <SelectValue/>
                                </SelectTrigger>
                                <SelectContent>
                                    {[5, 10, 20].map((size) => (
                                        <SelectItem key={size} value={String(size)}>
                                            {size}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <span className="text-sm text-muted-foreground">entries</span>
                        </div>
                        <Input
                            placeholder="Search..."
                            className="h-8 w-full sm:w-64"
                        />
                    </div>
                    <Skeleton className="h-[500px] w-full"/>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing 1 to 1 of 1 entries
                        </p>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronLeft className="h-4 w-4"/>
                                <span className="sr-only">Previous page</span>
                            </Button>
                            <Button
                                size="icon"
                                className="h-8 w-8"
                            >
                                1
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronRight className="h-4 w-4"/>
                                <span className="sr-only">Next page</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    )
}

export const AttendancePageSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
                    <Skeleton className="h-4 w-[250px]"/>
                </div>
                <Skeleton className="h-10 w-[250px]"/>
            </div>
            <Card>
                <div className="w-full space-y-4 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Show</span>
                            <Select value="5" disabled>
                                <SelectTrigger className="h-8 w-16">
                                    <SelectValue/>
                                </SelectTrigger>
                                <SelectContent>
                                    {[5, 10, 20].map((size) => (
                                        <SelectItem key={size} value={String(size)}>
                                            {size}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <span className="text-sm text-muted-foreground">entries</span>
                        </div>
                        <div className="flex gap-4">
                            <Skeleton className="h-9 w-[70px] px-4 space-x-2"/>
                            <Skeleton className="h-9 w-[150px] px-4 space-x-2"/>
                        </div>
                    </div>
                    <Skeleton className="h-[500px] w-full"/>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing 1 to 1 of 1 entries
                        </p>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronLeft className="h-4 w-4"/>
                                <span className="sr-only">Previous page</span>
                            </Button>
                            <Button
                                size="icon"
                                className="h-8 w-8"
                            >
                                1
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronRight className="h-4 w-4"/>
                                <span className="sr-only">Next page</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    )
}

export const ResultsPageSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Results</h1>
                    <Skeleton className="h-4 w-[250px]"/>
                </div>
                <Skeleton className="h-9 w-[250px]"/>
            </div>
            <Card>
                <div className="w-full space-y-4 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Show</span>
                            <Select value="5" disabled>
                                <SelectTrigger className="h-8 w-16">
                                    <SelectValue/>
                                </SelectTrigger>
                                <SelectContent>
                                    {[5, 10, 20].map((size) => (
                                        <SelectItem key={size} value={String(size)}>
                                            {size}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <span className="text-sm text-muted-foreground">entries</span>
                        </div>
                        <div className="flex item-center gap-2 sm:gap-4">
                            <Skeleton className="h-9 w-[70px] px-4 space-x-2"/>
                            <Input
                                placeholder="Search..."
                                className="h-8 w-full sm:w-64"
                            />
                        </div>
                    </div>
                    <Skeleton className="h-[500px] w-full"/>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing 1 to 1 of 1 entries
                        </p>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronLeft className="h-4 w-4"/>
                                <span className="sr-only">Previous page</span>
                            </Button>
                            <Button
                                size="icon"
                                className="h-8 w-8"
                            >
                                1
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronRight className="h-4 w-4"/>
                                <span className="sr-only">Next page</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    )
}

export const GradesPageSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Grades</h1>
                    <Skeleton className="h-4 w-[250px]"/>
                </div>
                <Button disabled>
                    <Plus className="h-4 w-4"/>
                    <span className="action-btn">Add Grades</span>
                </Button>
            </div>
            <Card>
                <div className="w-full space-y-4 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <Input
                            placeholder="Search..."
                            className="h-8 w-full sm:w-64"
                        />
                    </div>
                    <Skeleton className="h-[500px] w-full"/>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing 1 to 1 of 1 entries
                        </p>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronLeft className="h-4 w-4"/>
                                <span className="sr-only">Previous page</span>
                            </Button>
                            <Button
                                size="icon"
                                className="h-8 w-8"
                            >
                                1
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                disabled
                            >
                                <ChevronRight className="h-4 w-4"/>
                                <span className="sr-only">Next page</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    )
}

export const AnnouncementPageSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Announcements</h1>
                    <Skeleton className="h-4 w-[250px]"/>
                </div>
                <Skeleton className="h-9 w-[250px]"/>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {
                    Array.from({length: 4}).map((_, index) => (
                        <Skeleton key={index} className="h-[200px] w-full"/>
                    ))
                }
            </div>
        </div>
    )
}

export const MessagesPageSkeleton = () => {
    return (
        <div className="space-y-4 sm:space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Messages
                    </h1>
                    <Skeleton className="h-4 w-[250px]"/>
                </div>
                <Skeleton className="h-9 w-[250px]"/>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-1 order-2 lg:order-1">
                    <CardHeader className="pb-3">
                        <div className="relative">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
                            <Input
                                placeholder="Search messages..."
                                className="pl-8"
                            />
                        </div>
                    </CardHeader>
                    <div className="p-3 sm:p-6">
                        <Skeleton className="h-[500px] w-full"/>
                    </div>
                </Card>

                <Card className="lg:col-span-2 order-1 lg:order-2">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg sm:text-xl">
                            Conversation
                        </CardTitle>
                        <CardDescription className="text-xs sm:text-sm">
                            Select a conversation to view messages
                        </CardDescription>
                    </CardHeader>
                    <div className="p-3 sm:p-6">
                        <Skeleton className="h-[500px] w-full"/>
                    </div>
                </Card>
            </div>
        </div>
    )
}

export const MessageBlockSkeleton = () => {
    return (
        <>
            <Card className="lg:col-span-1 order-2 lg:order-1">
                <CardHeader className="pb-3">
                    <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
                        <Input
                            placeholder="Search messages..."
                            className="pl-8"
                        />
                    </div>
                </CardHeader>
                <div className="p-3 sm:p-6">
                    <Skeleton className="h-[500px] w-full"/>
                </div>
            </Card>
            <Card className="lg:col-span-2 order-1 lg:order-2">
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg sm:text-xl">
                        Conversation
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm">
                        Select a conversation to view messages
                    </CardDescription>
                </CardHeader>
                <div className="p-3 sm:p-6">
                    <Skeleton className="h-[500px] w-full"/>
                </div>
            </Card>
        </>
    )
}

export const FinancePageSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Finances & Fees
                    </h1>
                    <Skeleton className="h-5 w-[250px]"/>
                </div>
                <Button disabled>
                    <Plus className="h-4 w-4"/>
                    <span className="action-btn">Add Record</span>
                </Button>
            </div>
            <div className="space-y-4">
                <Tabs aria-disabled={true}>
                    <TabsList className="flex-wrap settings tabs">
                        <TabsTrigger disabled value="overview" className="gap-2">
                            <GraduationCap className="h-4 w-4"/>
                            <span className="tabs-text">Overview</span>
                        </TabsTrigger>
                        <TabsTrigger disabled value="expenses" className="gap-2">
                            <CircleDollarSign className="h-4 w-4"/>
                            <span className="tabs-text">Expenses</span>
                        </TabsTrigger>
                        <TabsTrigger disabled value="salaries" className="gap-2">
                            <HandCoins className="h-4 w-4"/>
                            <span className="tabs-text">Salaries</span>
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                <div className="space-y-8">
                    <div className="grid gap-4 md:grid-cols-3">
                        {Array.from({length: 3}).map((_, index) => (
                            <Skeleton key={index} className="h-[150px] w-full"/>
                        ))}
                    </div>

                    <Card>
                        <div className="w-full space-y-4 p-4">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground">Show</span>
                                    <Select value="5" disabled>
                                        <SelectTrigger className="h-8 w-16">
                                            <SelectValue/>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {[5, 10, 20].map((size) => (
                                                <SelectItem key={size} value={String(size)}>
                                                    {size}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <span className="text-sm text-muted-foreground">entries</span>
                                </div>
                                <div className="flex gap-4">
                                    <Skeleton className="h-9 w-[70px] px-4 space-x-2"/>
                                    <Input
                                        placeholder="Search Fee Records..."
                                        className="h-8 w-full sm:w-64"
                                    />
                                </div>
                            </div>
                            <Skeleton className="h-[500px] w-full"/>
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm text-muted-foreground">
                                    Showing 1 to 1 of 1 entries
                                </p>
                                <div className="flex items-center gap-1">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-8 w-8"
                                        disabled
                                    >
                                        <ChevronLeft className="h-4 w-4"/>
                                        <span className="sr-only">Previous page</span>
                                    </Button>
                                    <Button
                                        size="icon"
                                        className="h-8 w-8"
                                    >
                                        1
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-8 w-8"
                                        disabled
                                    >
                                        <ChevronRight className="h-4 w-4"/>
                                        <span className="sr-only">Next page</span>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}

export const FinanceTabsSkeleton = () => {
    return (
        <div className="space-y-4">
            <Tabs aria-disabled={true}>
                <TabsList className="flex-wrap settings tabs">
                    <TabsTrigger disabled value="overview" className="gap-2">
                        <GraduationCap className="h-4 w-4"/>
                        <span className="tabs-text">Overview</span>
                    </TabsTrigger>
                    <TabsTrigger disabled value="expenses" className="gap-2">
                        <CircleDollarSign className="h-4 w-4"/>
                        <span className="tabs-text">Expenses</span>
                    </TabsTrigger>
                    <TabsTrigger disabled value="salaries" className="gap-2">
                        <HandCoins className="h-4 w-4"/>
                        <span className="tabs-text">Salaries</span>
                    </TabsTrigger>
                </TabsList>
            </Tabs>

            <div className="space-y-8">
                <div className="grid gap-4 md:grid-cols-3">
                    {Array.from({length: 3}).map((_, index) => (
                        <Skeleton key={index} className="h-[150px] w-full"/>
                    ))}
                </div>

                <Card>
                    <div className="w-full space-y-4 p-4">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Show</span>
                                <Select value="5" disabled>
                                    <SelectTrigger className="h-8 w-16">
                                        <SelectValue/>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {[5, 10, 20].map((size) => (
                                            <SelectItem key={size} value={String(size)}>
                                                {size}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <span className="text-sm text-muted-foreground">entries</span>
                            </div>
                            <div className="flex gap-4">
                                <Skeleton className="h-9 w-[70px] px-4 space-x-2"/>
                                <Input
                                    placeholder="Search Fee Records..."
                                    className="h-8 w-full sm:w-64"
                                />
                            </div>
                        </div>
                        <Skeleton className="h-[500px] w-full"/>
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-muted-foreground">
                                Showing 1 to 1 of 1 entries
                            </p>
                            <div className="flex items-center gap-1">
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-8 w-8"
                                    disabled
                                >
                                    <ChevronLeft className="h-4 w-4"/>
                                    <span className="sr-only">Previous page</span>
                                </Button>
                                <Button
                                    size="icon"
                                    className="h-8 w-8"
                                >
                                    1
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-8 w-8"
                                    disabled
                                >
                                    <ChevronRight className="h-4 w-4"/>
                                    <span className="sr-only">Next page</span>
                                </Button>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    )
}

export const ResourcesPageSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Resources Library
                    </h1>
                    <Skeleton className="h-5 w-full"/>
                </div>
                <Skeleton className="h-9 w-[250px]"/>
            </div>
            <Card>
                <div className="w-full space-y-4 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Show</span>
                            <Select>
                                <SelectTrigger className="h-8 w-16">
                                    <SelectValue/>
                                </SelectTrigger>
                                <SelectContent>
                                    {[5, 10, 20].map((size) => (
                                        <SelectItem key={size} value={String(size)}>
                                            {size}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <span className="text-sm text-muted-foreground">entries</span>
                        </div>
                        <Input
                            placeholder="Search Resources..."
                            className="h-8 w-full sm:w-64"
                        />
                    </div>
                </div>
                <div className="p-3 sm:p-3">
                    <Skeleton className="h-[500px] w-full"/>
                </div>
            </Card>
        </div>
    )
}

export const SettingsPageSkeleton = () => {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground">
                    Manage your account and system preferences
                </p>
            </div>
            <div className="space-y-4">
                <Tabs aria-disabled={true}>
                    <TabsList className="flex-wrap settings tabs">
                        <TabsTrigger disabled value="profile" className="gap-2">
                            <CircleUserRound className="h-4 w-4"/>
                            <span className="tabs-text">Profile</span>
                        </TabsTrigger>
                        <TabsTrigger disabled value="security" className="gap-2">
                            <ShieldBan className="h-4 w-4"/>
                            <span className="tabs-text">Security</span>
                        </TabsTrigger>
                        <TabsTrigger disabled value="sessions" className="gap-2">
                            <Key className="h-4 w-4"/>
                            <span className="tabs-text">Sessions</span>
                        </TabsTrigger>
                        <TabsTrigger disabled value="organizations" className="gap-2">
                            <Building2 className="h-4 w-4"/>
                            <span className="tabs-text">Organizations</span>
                        </TabsTrigger>
                        <TabsTrigger disabled value="preferences" className="gap-2">
                            <Settings className="h-4 w-4"/>
                            <span className="tabs-text">Preferences</span>
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                    <div className="flex flex-col space-y-1.5 p-6">
                        <h1 className="text-2xl font-semibold leading-none tracking-tight">
                            Profile Information
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Update your personal information
                        </p>
                    </div>
                    <div className="p-6 pt-0">
                        <Skeleton className="h-[500px] w-full"/>
                    </div>
                </div>
            </div>
        </div>
    )
}

export const ProfilePageSkeleton = () => {
    return (
        <div className="space-y-6">
            <div className="p-6 pt-0">
                <Skeleton className="h-[500px] w-full"/>
            </div>
        </div>
    )
}