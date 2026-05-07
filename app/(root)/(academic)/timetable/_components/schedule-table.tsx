"use client"

import React, {useMemo, useState} from 'react'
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
import {
    getAllChildren,
    getAllClasses,
    getAllPeriods,
    getChildTimetable,
    getClassTimetable
} from "@/lib/actions/db-queries";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from "@/components/ui/dropdown-menu";
import EditScheduleForm from "./edit-schedule-form";
import {capitalizeFirstLetter, formatMonthYear, initials} from "@/lib/utils";
import {days} from "@/constants/utils";
import {Skeleton} from "@/components/ui/skeleton";
import EditPeriodsForm from "@/app/(root)/(academic)/timetable/_components/edit-periods-form";
import {Role} from "@/lib/sidebar-data";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";


type TeacherInfo = {
    id: string;
    name: string;
    image: string | null;
    hireDate: string;
}


const Scheduletable = ({role}: { role: Role }) => {
    const [isFormComplete, setIsFormComplete] = useState(false);
    const [isEditTimetableFormComplete, setIsEditTimetableFormComplete] = useState(false);
    const [isEditPeriodFormComplete, setIsEditPeriodFormComplete] = useState(false);
    const [openEditTimetable, setOpenEditTimetable] = useState(false);
    const [openEditPeriods, setOpenEditPeriods] = useState(false);
    const [selectedClassId, setSelectedClassId] = useState<string | undefined>();
    const [selectedChildId, setSelectedChildId] = useState<string | undefined>();
    const [selectedChildClassId, setSelectedChildClassId] = useState<string | undefined>();
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization();


    const orgId = activeOrganization?.id
    const {data: allClasses, isLoading: loadingClasses} = useQuery({
        queryKey: ['all-classes', orgId],
        queryFn: getAllClasses,
        enabled: (role === "admin" || role === "secretary") && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const classes = (allClasses ?? []).map((cls) => ({
        id: cls.id,
        name: cls.name,
    }))

    const {data: allChildren, isLoading: loadingChildren} = useQuery({
        queryKey: ['children', orgId],
        queryFn: getAllChildren,
        enabled: role === "parent" && !!orgId,
        staleTime: Infinity,
    })

    const children = useMemo(() => (allChildren ?? []).flatMap(child => (
        child.children.map((c) => ({
            id: c.id,
            name: c.name,
            classId: c.classId,
        }))
    )), [allChildren])

    React.useEffect(() => {
        if ((role === "admin" || role === "secretary") && (allClasses?.length && !selectedClassId)) {
            setSelectedClassId(allClasses[0]?.id);
        }
    }, [role, allClasses, selectedClassId]);

    React.useEffect(() => {
        if (role === "parent" && (children?.length && !selectedChildId)) {
            setSelectedChildId(children[0]?.id);
            setSelectedChildClassId(children[0]?.classId);
        }
    }, [role, children, selectedChildId]);

    const {data: periodData} = useQuery({
        queryKey: ["periods", orgId],
        queryFn: getAllPeriods,
        enabled: !!orgId,
        staleTime: Infinity,
    })

    const periods = periodData ?? []

    // CLASS TIMETABLE
    const {data: classTimetable = [], isLoading: loadingClassTimetable} = useQuery({
        queryKey: ["timetable", orgId, "class-timetable", selectedClassId],
        queryFn: ({queryKey}) => {
            const selectedClassId = queryKey[2];
            if (!selectedClassId) return Promise.resolve([]);
            return getClassTimetable(selectedClassId)
        },
        enabled: (role === "admin" || role === "secretary") && !!selectedClassId && !!orgId,
        staleTime: Infinity,
    })

    const classData = Object.values(
        classTimetable.reduce((acc, row) => {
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

    // STUDENT TIMETABLE
    const {data: childTimetable = [], isLoading: loadingChildTimetable} = useQuery({
        queryKey: ["timetable", orgId, "child-timetable", selectedChildId, selectedChildClassId],
        queryFn: ({queryKey}) => {
            const childId = queryKey[2];
            const classId = queryKey[3];
            if (!selectedChildId) return Promise.resolve([]);
            return getChildTimetable({childId, classId})
        },
        enabled: role === "parent" && !!selectedChildId && !!orgId,
        staleTime: Infinity,
    })

    const studentData = Object.values(
        childTimetable.reduce((acc, row) => {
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

    const timetable = role === "parent" ? studentData : classData;
    const dropDownData = role === "parent" ? children : classes;
    const dropDownValue = role === "parent" ? selectedChildId : selectedClassId;
    const isLoading = role === "parent" ? loadingChildren || loadingChildTimetable : loadingClasses || loadingClassTimetable;

    const handleSelectChange = (id: string) => {
        if (role === "parent") {
            const child = children.find(c => c.id === id)
            setSelectedChildId(id);
            setSelectedChildClassId(child?.classId);
        } else {
            setSelectedClassId(id);
        }
    }
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Timetable</h1>
                    <p className="text-muted-foreground">
                        {(role === "admin" || role === "secretary") ? (
                            "View and manage class schedules"
                        ) : (
                            "Stay updated with the class timetables"
                        )}
                    </p>
                </div>
                {(role === "admin" || role === "secretary") && (
                    <div className="flex gap-2">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="cursor-pointer"
                                        disabled={!isOnline || periods.length === 0}>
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
                        {(loadingClasses || loadingChildren) ? (
                            <Skeleton className="h-9 w-[70px] px-4 space-x-2"/>
                        ) : (
                            <Select
                                value={dropDownValue ?? ""}
                                onValueChange={handleSelectChange}
                                disabled={dropDownData?.length === 0}
                            >
                                <SelectTrigger className="h-9 w-fit px-4 space-x-2 cursor-pointer">
                                    <SelectValue
                                        placeholder={dropDownData?.length ? "Select data" : "No data Found"}/>
                                </SelectTrigger>
                                <SelectContent>
                                    {(loadingClasses || loadingChildren) ? (
                                        <SelectItem value="loading" disabled>
                                            Loading...
                                        </SelectItem>
                                    ) : (
                                        dropDownData.map((d) => (
                                            <SelectItem key={d.id} value={d.id} className="cursor-pointer">
                                                {d.name}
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
                            {isLoading ? (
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
                            timetable={timetable}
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
