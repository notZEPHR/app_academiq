"use client"

import React, {useState} from 'react'
import {Button} from "@/components/ui/button";
import {Edit, Plus} from "lucide-react";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import {HoverCard, HoverCardContent, HoverCardTrigger} from "@/components/ui/hover-card";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import AddScheduleForm from "./add-schedule-form";
import CreatePeriodsForm from "./create-periods-form";
import {useQuery} from "@tanstack/react-query";
import {getActiveUserRole, getAllClasses, getAllPeriods, getClassTimetable} from "@/lib/actions/db-queries";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from "@/components/ui/dropdown-menu";
import EditScheduleForm from "./edit-schedule-form";
import {capitalizeFirstLetter, formatMonthYear, initials, isRole} from "@/lib/utils";
import {days} from "@/constants/utils";
import {Skeleton} from "@/components/ui/skeleton";
import EditPeriodsForm from "@/app/(root)/(academic)/timetable/_components/edit-periods-form";
import {Role} from "@/lib/sidebar-data";
import {useAuthStore} from "@/lib/store/auth-store";
import {useNetwork} from "@/components/providers/network-provider";


type TeacherInfo = {
    id: string;
    name: string;
    image: string | null;
    hireDate: string;
}


const Scheduletable = () => {
    const [isFormComplete, setIsFormComplete] = useState(false);
    const [isEditTimetableFormComplete, setIsEditTimetableFormComplete] = useState(false);
    const [isEditPeriodFormComplete, setIsEditPeriodFormComplete] = useState(false);
    const [openEditTimetable, setOpenEditTimetable] = useState(false);
    const [openEditPeriods, setOpenEditPeriods] = useState(false);
    const [selectedClassId, setSelectedClassId] = useState<string | undefined>();
    const userId = useAuthStore((state) => state.user?.id);
    const {isOnline} = useNetwork();

    const {data: role} = useQuery({
        queryKey: ["user_role", userId],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!userId,
    })
    const user_role: Role = isRole(role) ? role : "user"

    const {data: allClasses, isLoading: loadingClasses} = useQuery({
        queryKey: ["all-classes"],
        queryFn: getAllClasses,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const classes = (allClasses ?? []).map((cls) => ({
        id: cls.id,
        name: cls.name,
    }))

    React.useEffect(() => {
        if (allClasses?.length) {
            setSelectedClassId(allClasses[0]?.id);
        }
    }, [allClasses]);

    const {data: periodData} = useQuery({
        queryKey: ["periods"],
        queryFn: getAllPeriods,
        staleTime: Infinity,
    })

    const periods = periodData ?? []

    const {data: classTimetable, isLoading: loadingClassTimetable} = useQuery({
        queryKey: ["class-timetable", selectedClassId],
        queryFn: ({queryKey}) => {
            const selectedClassId = queryKey[1];
            if (!selectedClassId) return Promise.resolve([]);
            return getClassTimetable(selectedClassId)
        },
        enabled: !!selectedClassId,
        staleTime: Infinity,
    })

    const data = classTimetable ?? []

    const timetable = Object.values(
        data.reduce((acc, row) => {
            if (!acc[row.position]) {
                acc[row.position] = {
                    position: row.position,
                    startTime: row.startTime,
                    endTime: row.endTime,
                    days: {}
                }
            }

            acc[row.position].days[row.day] = row;

            return acc
        }, {} as Record<number, any>)
    ).sort((a, b) => a.position - b.position)

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Timetable</h1>
                    <p className="text-muted-foreground">
                        {user_role === "admin" ? (
                            "View and manage class schedules"
                        ) : (
                            "Stay updated with the class timetables"
                        )}
                    </p>
                </div>
                {role === "admin" && (
                    <div className="flex gap-2">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="cursor-pointer" disabled={!isOnline}>
                                    <Edit className="h-4 w-4"/>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="pt-2">
                                <DropdownMenuItem
                                    className="cursor-pointer"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenEditTimetable(true)
                                    }}
                                >
                                    Edit timetable
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    className="cursor-pointer"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenEditPeriods(true)
                                    }}
                                >
                                    Edit periods
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <Dialog onOpenChange={(open) => {
                            if (!open) {
                                setIsFormComplete(false);
                            }
                        }}>
                            <DialogTrigger asChild>
                                <Button className="cursor-pointer" disabled={!isOnline}>
                                    {!isOnline ? (
                                        <p className="text-xs text-yellow-600 font-medium">
                                            Network error
                                        </p>
                                    ) : (
                                        <>
                                            <Plus className="h-4 w-4"/>
                                            <span className="action-btn">
                                        {periods.length === 0 ? (
                                            "Create Periods"
                                        ) : (
                                            "Add Schedule"
                                        )}
                                    </span>
                                        </>
                                    )}
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-3xl rounded-lg p-4">
                                {!isFormComplete && (
                                    <DialogHeader className="px-6 pt-6">
                                        <DialogTitle className="text-3xl">
                                            {periods.length === 0 ? (
                                                "Create Periods"
                                            ) : (
                                                "Create Schedule"
                                            )}
                                        </DialogTitle>
                                        <DialogDescription>
                                            {periods.length === 0 ? (
                                                "Create periods for the timetable"
                                            ) : (
                                                "Add a schedule for all classes in your school"
                                            )}
                                        </DialogDescription>
                                    </DialogHeader>
                                )}
                                {periods.length === 0 ? (
                                    <CreatePeriodsForm
                                        className="shadow-none bg-transparent"
                                        onCompleteChange={setIsFormComplete}
                                    />
                                ) : (
                                    <AddScheduleForm
                                        periods={periods}
                                        className="shadow-none bg-transparent"
                                        onCompleteChange={setIsFormComplete}
                                    />
                                )}
                            </DialogContent>
                        </Dialog>
                    </div>
                )}
            </div>

            <Card>
                <div className="flex justify-between">
                    <CardHeader>
                        <CardTitle className="schedule-title">Class Schedule</CardTitle>
                        <CardDescription>Weekly timetable for selected class</CardDescription>
                    </CardHeader>

                    <div className="p-5">
                        {loadingClasses ? (
                            <Skeleton className="h-9 w-[70px] px-4 space-x-2"/>
                        ) : (
                            <Select
                                value={selectedClassId ?? ""}
                                onValueChange={setSelectedClassId}
                                disabled={allClasses?.length === 0}
                            >
                                <SelectTrigger className="h-9 w-fit px-4 space-x-2">
                                    <SelectValue
                                        placeholder={allClasses?.length ? "Select Class" : "No Classes Found"}/>
                                </SelectTrigger>
                                <SelectContent>
                                    {loadingClasses ? (
                                        <SelectItem value="loading" disabled>
                                            Loading...
                                        </SelectItem>
                                    ) : (
                                        classes.map((cls) => (
                                            <SelectItem key={cls.id} value={cls.id}>
                                                {cls.name}
                                            </SelectItem>
                                        ))
                                    )}
                                </SelectContent>
                            </Select>
                        )}
                    </div>
                </div>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Time</TableHead>
                                {days.map((day) => (
                                    <TableHead key={day}>
                                        {capitalizeFirstLetter(day)}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {(loadingClasses || loadingClassTimetable) ? (
                                Array.from({length: 10}).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell>
                                            <Skeleton className="h-5 w-full rounded-md"/>
                                        </TableCell>
                                        {Array.from({length: 5}).map((_, i) => {
                                            return (
                                                <TableCell key={i}>
                                                    <Skeleton className="h-5 w-full rounded-md"/>
                                                </TableCell>
                                            )
                                        })}
                                    </TableRow>
                                ))
                            ) : (
                                timetable.length ? (
                                    timetable.map((row) => (
                                        <TableRow key={row.position}>
                                            <TableCell
                                                className="font-medium">{row.startTime.slice(0, 5)} - {row.endTime.slice(0, 5)}</TableCell>
                                            {days.map((day) => {
                                                const cell = row.days[day];

                                                return (
                                                    <TableCell key={day}>
                                                        {cell ? (
                                                            <HoverCard>
                                                                <HoverCardTrigger
                                                                    className="cursor-pointer"
                                                                    asChild>
                                                                    <Button variant="link" className="text-foreground">
                                                                        {capitalizeFirstLetter(cell.subject)}
                                                                    </Button>
                                                                </HoverCardTrigger>
                                                                <HoverCardContent>
                                                                    {cell.teachers.map((t: TeacherInfo) => (
                                                                        <div key={t.id} className="flex gap-4">
                                                                            <Avatar>
                                                                                <AvatarImage
                                                                                    src={t.image ?? ""}
                                                                                    alt={t.name}
                                                                                />
                                                                                <AvatarFallback>{initials(t.name)}</AvatarFallback>
                                                                            </Avatar>
                                                                            <div className="space-y-1">
                                                                                <h4 className="text-sm font-semibold">{capitalizeFirstLetter(t.name)}</h4>
                                                                                <div
                                                                                    className="text-muted-foreground text-xs">
                                                                                    Joined {formatMonthYear(t.hireDate)}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </HoverCardContent>
                                                            </HoverCard>
                                                        ) : (
                                                            <span className="text-muted-foreground text-sm">-</span>
                                                        )}
                                                    </TableCell>
                                                )
                                            })}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={days.length + 1}
                                                   className="text-center text-muted-foreground pt-10">
                                            No schedule available
                                        </TableCell>
                                    </TableRow>
                                )
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={openEditTimetable}
                    onOpenChange={(open) => {
                        setOpenEditTimetable(open);
                        if (!open) {
                            setIsEditTimetableFormComplete(false);
                        }
                    }}
            >
                <DialogContent className="max-w-3xl rounded-lg p-4">
                    {!isEditTimetableFormComplete && (
                        <DialogHeader className="px-6 pt-6">
                            <DialogTitle className="text-3xl">Update class timetable</DialogTitle>
                            <DialogDescription>Update timetable information</DialogDescription>
                        </DialogHeader>
                    )}
                    {timetable.length > 0 ? (
                        <EditScheduleForm
                            periods={periods}
                            timetable={data}
                            classId={selectedClassId ?? ""}
                            onCompleteChange={setIsEditTimetableFormComplete}
                        />
                    ) : (
                        <div
                            className="flex flex-col items-center justify-center gap-4 p-5 text-center text-muted-foreground">
                            No Timetable set up yet.
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={openEditPeriods}
                    onOpenChange={(open) => {
                        setOpenEditPeriods(open);
                        if (!open) {
                            setIsEditPeriodFormComplete(false);
                        }
                    }}
            >
                <DialogContent className="max-w-3xl rounded-lg p-4">
                    {!isEditPeriodFormComplete && (
                        <DialogHeader className="px-6 pt-6">
                            <DialogTitle className="text-3xl">Update period structure</DialogTitle>
                            <DialogDescription>Update periods for timetables</DialogDescription>
                        </DialogHeader>
                    )}
                    {periods.length > 0 ? (
                        <EditPeriodsForm
                            periodData={periods}
                            onCompleteChange={setIsEditPeriodFormComplete}
                        />
                    ) : (
                        <div
                            className="flex flex-col items-center justify-center gap-4 p-5 text-center text-muted-foreground">
                            No Periods set up yet.
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
export default Scheduletable
