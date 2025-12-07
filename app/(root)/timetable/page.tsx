"use client";

import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Edit} from "lucide-react";

const timetable = [
    {
        time: "08:00 - 09:00",
        monday: "Mathematics",
        tuesday: "Science",
        wednesday: "English",
        thursday: "Mathematics",
        friday: "Science",
    },
    {
        time: "09:00 - 10:00",
        monday: "Science",
        tuesday: "Mathematics",
        wednesday: "Science",
        thursday: "English",
        friday: "Mathematics",
    },
    {
        time: "10:00 - 11:00",
        monday: "English",
        tuesday: "English",
        wednesday: "Mathematics",
        thursday: "Science",
        friday: "English",
    },
];

export default function TimetablePage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Timetable</h1>
                    <p className="text-muted-foreground">
                        View and manage class schedules
                    </p>
                </div>
                <div className="flex gap-2">
                    <Select>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Select class"/>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="10a">10A</SelectItem>
                            <SelectItem value="10b">10B</SelectItem>
                            <SelectItem value="9a">9A</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button>
                        <Edit className="mr-2 h-4 w-4"/>
                        Edit Schedule
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Class Schedule</CardTitle>
                    <CardDescription>Weekly timetable for selected class</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Time</TableHead>
                                <TableHead>Monday</TableHead>
                                <TableHead>Tuesday</TableHead>
                                <TableHead>Wednesday</TableHead>
                                <TableHead>Thursday</TableHead>
                                <TableHead>Friday</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {timetable.map((row, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{row.time}</TableCell>
                                    <TableCell>{row.monday}</TableCell>
                                    <TableCell>{row.tuesday}</TableCell>
                                    <TableCell>{row.wednesday}</TableCell>
                                    <TableCell>{row.thursday}</TableCell>
                                    <TableCell>{row.friday}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
