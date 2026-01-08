"use client";

import React from "react";
import {Card, CardContent, CardHeader} from "@/components/ui/card";
import {Separator} from "@/components/ui/separator";
import {Button} from "@/components/ui/button";
import {Building2, Edit3, GraduationCap, Layers3, Users2} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import type {DepartmentBundle} from "./mock-data";
import EditDepartmentForm from "./edit-department-form";

type Props = {
    data: DepartmentBundle;
};

export function DepartmentHeader({data}: Props) {
    const {department, subjects, classes, teachers} = data;

    return (
        <Card className="overflow-hidden">
            <CardHeader className="p-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                            <h1 className="text-xl sm:text-2xl font-semibold leading-tight flex items-center gap-2">
                                <Building2 className="h-6 w-6"/>
                                {department.name}
                            </h1>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Head of Department:{" "}
                            <span className="font-medium">{department.head}</span>
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button className="gap-2 cursor-pointer" variant="default">
                                    <Edit3 className="h-4 w-4"/> Edit Department
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-lg p-0 max-w-lg">
                                <DialogHeader className="px-6 pt-6">
                                    <DialogTitle className="text-3xl">Edit Department</DialogTitle>
                                    <DialogDescription>
                                        Update the department name and head of department.
                                    </DialogDescription>
                                </DialogHeader>
                                <EditDepartmentForm initialData={department}/>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>
                <Separator/>
            </CardHeader>
            <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="space-y-1">
                        <div className="text-muted-foreground flex items-center gap-2">
                            <GraduationCap className="h-4 w-4"/>
                            Subjects
                        </div>
                        <div className="font-medium">{subjects.length}</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground flex items-center gap-2">
                            <Layers3 className="h-4 w-4"/>
                            Classes
                        </div>
                        <div className="font-medium">{classes.length}</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-muted-foreground flex items-center gap-2">
                            <Users2 className="h-4 w-4"/>
                            Teachers
                        </div>
                        <div className="font-medium">{teachers.length}</div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
