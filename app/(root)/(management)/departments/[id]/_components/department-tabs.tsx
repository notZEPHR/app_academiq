"use client";

import React from "react";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Button} from "@/components/ui/button";
import {BookOpen, Info, Layers3, Users2} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import AddClassForm from "@/app/(root)/(management)/classes/_components/add-class-form";
import {Department} from "@/types/utils";
import {capitalizeFirstLetter} from "@/lib/utils";

type DepartmentTabsProps = {
    department: Department;
}

export function DepartmentTabs({department}: DepartmentTabsProps) {

    return (
        <Tabs defaultValue="overview" className="w-full">
            <div className="flex items-center justify-between">
                <TabsList className="flex-wrap tabs">
                    <TabsTrigger value="overview" className="gap-2 cursor-pointer">
                        <Info className="h-4 w-4"/>
                        <span className="tabs-text">Overview</span>
                    </TabsTrigger>
                    <TabsTrigger value="subjects" className="gap-2 cursor-pointer">
                        <BookOpen className="h-4 w-4"/>
                        <span className="tabs-text">Subjects</span>
                    </TabsTrigger>
                    <TabsTrigger value="classes" className="gap-2 cursor-pointer">
                        <Layers3 className="h-4 w-4"/>
                        <span className="tabs-text">Classes</span>
                    </TabsTrigger>
                    <TabsTrigger value="teachers" className="gap-2 cursor-pointer">
                        <Users2 className="h-4 w-4"/>
                        <span className="tabs-text">Teachers</span>
                    </TabsTrigger>
                </TabsList>
            </div>

            <TabsContent value="overview" className="mt-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Department Overview</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="space-y-1">
                            <div className="text-muted-foreground">Department Name</div>
                            <div className="font-medium">{capitalizeFirstLetter(department.name)}</div>
                        </div>
                        <div className="space-y-1">
                            <div className="text-muted-foreground">Head of Department</div>
                            <div className="font-medium">
                                {capitalizeFirstLetter(department.head?.name) || "Not assigned"}
                            </div>
                        </div>
                        <div className="space-y-1">
                            <div className="text-muted-foreground">Summary</div>
                            <div className="font-medium">
                                {department.subjects.length} {department.subjects.length === 1 ? "Subject" : "Subjects"}
                                {" "}•{" "}
                                {department.classes.length} {department.classes.length === 1 ? "Class" : "Classes"}
                                {" "}•{" "}
                                {department.teachers.length} {department.teachers.length === 1 ? "Teacher" : "Teachers"}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="subjects" className="mt-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 gap-2">
                        <CardTitle>Subjects in {capitalizeFirstLetter(department.name)}</CardTitle>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button size="sm" variant="default" className="cursor-not-allowed" disabled>
                                    Add Subject
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-lg p-6 max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Add Subject</DialogTitle>
                                    <DialogDescription>
                                        Add a new subject to the {department.name} department.
                                    </DialogDescription>
                                </DialogHeader>
                                {/*<AddSubjectForm departmentName={department.name}/>*/}
                            </DialogContent>
                        </Dialog>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {department.subjects.map((s) => (
                                        <TableRow key={s.id}>
                                            <TableCell>{capitalizeFirstLetter(s.name)}</TableCell>
                                            {/*<TableCell className="text-right">*/}
                                            {/*    <Button*/}
                                            {/*        size="sm"*/}
                                            {/*        variant="ghost"*/}
                                            {/*        className="cursor-pointer text-destructive hover:bg-destructive hover:text-white"*/}
                                            {/*    >*/}
                                            {/*        <Trash2 className="h-4 w-4"/>*/}
                                            {/*    </Button>*/}
                                            {/*</TableCell>*/}
                                        </TableRow>
                                    ))}
                                    {!department.subjects.length && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={2}
                                                className="text-sm text-muted-foreground"
                                            >
                                                No subjects assigned to this department.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="classes" className="mt-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 gap-2">
                        <CardTitle>Classes in {capitalizeFirstLetter(department.name)}</CardTitle>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button size="sm" variant="default" className="cursor-not-allowed" disabled>
                                    Add Class
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-lg p-4 max-w-lg">
                                <DialogHeader className="px-2 pt-2">
                                    <DialogTitle>Add Class</DialogTitle>
                                    <DialogDescription>
                                        Create a new class and link it to the appropriate department and teacher.
                                    </DialogDescription>
                                </DialogHeader>
                                <AddClassForm className="shadow-none bg-transparent"/>
                            </DialogContent>
                        </Dialog>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Class</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {department.classes.map((cls) => (
                                        <TableRow key={cls.id}>
                                            <TableCell>{capitalizeFirstLetter(cls.name)}</TableCell>
                                            {/*<TableCell className="text-right">*/}
                                            {/*    <Button*/}
                                            {/*        size="sm"*/}
                                            {/*        variant="ghost"*/}
                                            {/*        className="cursor-pointer text-destructive hover:bg-destructive hover:text-white"*/}
                                            {/*    >*/}
                                            {/*        <Trash2 className="h-4 w-4"/>*/}
                                            {/*    </Button>*/}
                                            {/*</TableCell>*/}
                                        </TableRow>
                                    ))}
                                    {!department.classes.length && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={2}
                                                className="text-sm text-muted-foreground"
                                            >
                                                No classes linked to this department.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="teachers" className="mt-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 gap-2">
                        <CardTitle>Teachers in {capitalizeFirstLetter(department.name)}</CardTitle>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button size="sm" variant="default" className="cursor-not-allowed" disabled>
                                    Add Teacher
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-lg p-4 max-w-2xl">
                                <DialogHeader className="px-2 pt-2">
                                    <DialogTitle>Add Teacher</DialogTitle>
                                    <DialogDescription>
                                        Register a new teacher and assign them to this department.
                                    </DialogDescription>
                                </DialogHeader>
                                {/*<AddTeacherForm className="shadow-none bg-transparent"/>*/}
                            </DialogContent>
                        </Dialog>
                    </CardHeader>
                    <CardContent>
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Name</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {department.teachers.map((t) => (
                                        <TableRow key={t.id}>
                                            <TableCell>{capitalizeFirstLetter(t.name)}</TableCell>
                                            {/*<TableCell className="text-right">*/}
                                            {/*    <Button*/}
                                            {/*        size="sm"*/}
                                            {/*        variant="ghost"*/}
                                            {/*        className="cursor-pointer text-destructive hover:bg-destructive hover:text-white"*/}
                                            {/*    >*/}
                                            {/*        <Trash2 className="h-4 w-4"/>*/}
                                            {/*    </Button>*/}
                                            {/*</TableCell>*/}
                                        </TableRow>
                                    ))}
                                    {!department.teachers.length && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={2}
                                                className="text-sm text-muted-foreground"
                                            >
                                                No teachers assigned to this department.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    );
}
