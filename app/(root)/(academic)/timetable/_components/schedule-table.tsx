"use client"

import React from 'react'
import {Button} from "@/components/ui/button";
import {Edit, Plus} from "lucide-react";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import {Timetable} from "@/types/utils";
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
import EditScheduleForm from "./edit-schedule-form";
import {useAuthStore} from "@/lib/store/auth-store";

const timetable: Timetable[] = [
    {
        id: "1",
        time: "08:00 - 08:55",
        data: [
            {day: "monday", subject: "Mathematics"},
            {day: "tuesday", subject: "Science"},
            {day: "wednesday", subject: "English"},
            {day: "thursday", subject: "Mathematics"},
            {day: "friday", subject: "Science"},
        ],
    },
    {
        id: "2",
        time: "09:00 - 9:55",
        data: [
            {day: "monday", subject: "Science"},
            {day: "tuesday", subject: "Mathematics"},
            {day: "wednesday", subject: "Science"},
            {day: "thursday", subject: "English"},
            {day: "friday", subject: "Mathematics"},
        ],
    },
    {
        id: "3",
        time: "10:00 - 10:55",
        data: [
            {day: "monday", subject: "English"},
            {day: "tuesday", subject: "English"},
            {day: "wednesday", subject: "Mathematics"},
            {day: "thursday", subject: "Science"},
            {day: "friday", subject: "English"},
        ],
    },
    {
        id: "4",
        time: "11:00 - 11:55",
        data: [
            {day: "monday", subject: "English"},
            {day: "tuesday", subject: "English"},
            {day: "wednesday", subject: "Mathematics"},
            {day: "thursday", subject: "Science"},
            {day: "friday", subject: "English"},
        ],
    },
    {
        id: "5",
        time: "12:00 - 12:55",
        data: [
            {day: "monday", subject: "English"},
            {day: "tuesday", subject: "English"},
            {day: "wednesday", subject: "Mathematics"},
            {day: "thursday", subject: "Science"},
            {day: "friday", subject: "English"},
        ],
    },
    {
        id: "6",
        time: "13:00 - 13:55",
        data: [
            {day: "monday", subject: "English"},
            {day: "tuesday", subject: "English"},
            {day: "wednesday", subject: "Mathematics"},
            {day: "thursday", subject: "Science"},
            {day: "friday", subject: "English"},
        ],
    },
    {
        id: "8",
        time: "14:00 - 14:55",
        data: [
            {day: "monday", subject: "English"},
            {day: "tuesday", subject: "English"},
            {day: "wednesday", subject: "Mathematics"},
            {day: "thursday", subject: "Science"},
            {day: "friday", subject: "English"},
        ],
    },
    {
        id: "9",
        time: "15:00 - 15:55",
        data: [
            {day: "monday", subject: "English"},
            {day: "tuesday", subject: "English"},
            {day: "wednesday", subject: "Mathematics"},
            {day: "thursday", subject: "Science"},
            {day: "friday", subject: "English"},
        ],
    },
    {
        id: "10",
        time: "16:00 - 16:55",
        data: [
            {day: "monday", subject: "English"},
            {day: "tuesday", subject: "English"},
            {day: "wednesday", subject: "Mathematics"},
            {day: "thursday", subject: "Science"},
            {day: "friday", subject: "English"},
        ],
    },
    {
        id: "11",
        time: "17:00 - 17:55",
        data: [
            {day: "monday", subject: "English"},
            {day: "tuesday", subject: "English"},
            {day: "wednesday", subject: "Mathematics"},
            {day: "thursday", subject: "Science"},
            {day: "friday", subject: "English"},
        ],
    },
];

const classes = ["6A", "6B", "6C", "6D", "7A", "7B", "7C", "7D"]

const Scheduletable = () => {
    const role = useAuthStore((state) => state.user?.user_role)

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Timetable</h1>
                    <p className="text-muted-foreground">
                        {role === "admin" ? (
                            "View and manage class schedules"
                        ) : (
                            "Stay updated with the class timetables"
                        )}
                    </p>
                </div>
                {role === "admin" && (
                    <div className="flex gap-2">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="outline" className="cursor-pointer">
                                    <Edit className="h-4 w-4"/>
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-3xl rounded-lg p-4">
                                <DialogHeader className="px-6 pt-6">
                                    <DialogTitle className="text-3xl">Update schedule</DialogTitle>
                                    <DialogDescription>Update schedule information</DialogDescription>
                                </DialogHeader>
                                <EditScheduleForm/>
                            </DialogContent>
                        </Dialog>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button className="cursor-pointer">
                                    <Plus className="h-4 w-4"/>
                                    <span className="action-btn">Add Schedule</span>
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-3xl rounded-lg p-4">
                                <DialogHeader className="px-6 pt-6">
                                    <DialogTitle className="text-3xl">Create a schedule</DialogTitle>
                                    <DialogDescription>Add a schedule for all classes in your school</DialogDescription>
                                </DialogHeader>
                                <AddScheduleForm/>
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
                        <Select>
                            <SelectTrigger className="w-fit sm:w-[180px]">
                                <SelectValue placeholder="Select class"/>
                            </SelectTrigger>
                            <SelectContent>
                                {classes.map((cls, index) => (
                                    <SelectItem key={index} value={cls}>{cls}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Time</TableHead>
                                {timetable[0].data.map((row, index) => (
                                    <TableHead key={index}>
                                        {row.day.charAt(0).toUpperCase() + row.day.slice(1)}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {timetable.map((row, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{row.time}</TableCell>
                                    {row.data.map((cell, index) => (
                                        <TableCell key={index}>
                                            <HoverCard>
                                                <HoverCardTrigger
                                                    className="cursor-pointer"
                                                    asChild>
                                                    <Button variant="link" className="text-foreground">
                                                        {cell.subject}
                                                    </Button>
                                                </HoverCardTrigger>
                                                <HoverCardContent>
                                                    <div className="flex gap-4">
                                                        <Avatar>
                                                            <AvatarImage src="https://github.com/vercel.png"/>
                                                            <AvatarFallback>SL</AvatarFallback>
                                                        </Avatar>
                                                        <div className="space-y-1">
                                                            <h4 className="text-sm font-semibold">Mr. Somoye
                                                                Ligombela</h4>
                                                            {/*<p className="text-sm">*/}
                                                            {/*    The React Framework – created and maintained by @vercel.*/}
                                                            {/*</p>*/}
                                                            <div className="text-muted-foreground text-xs">
                                                                Joined December 2021
                                                            </div>
                                                        </div>
                                                    </div>
                                                </HoverCardContent>
                                            </HoverCard>
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
export default Scheduletable
