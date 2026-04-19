"use client";

import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Button} from "@/components/ui/button";
import {BookOpen, Info, Layers3, Plus, Users2} from "lucide-react";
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
import AddSubjectForm from "@/app/(root)/(academic)/subjects/_components/add-subject-form";
import {useState} from "react";
import AddTeacherForm from "@/app/(root)/(management)/teachers/_components/add-teacher-form";
import {useNetwork} from "@/components/providers/network-provider";

type DepartmentTabsProps = {
    department: Department;
}

export function DepartmentTabs({department}: DepartmentTabsProps) {
    const [isFormComplete, setIsFormComplete] = useState(false);
    const {isOnline} = useNetwork();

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
                                            <span className="action-btn">Add Subject</span>
                                        </>
                                    )}
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-lg max-w-3xl">
                                {!isFormComplete && (
                                    <DialogHeader className="px-6">
                                        <DialogTitle className="text-3xl">Add Subject</DialogTitle>
                                        <DialogDescription>
                                            Add subjects to your organization. Assign classes and teachers
                                            associated with it.
                                        </DialogDescription>
                                    </DialogHeader>
                                )}
                                <AddSubjectForm
                                    departmentId={department.id}
                                    onCompleteChange={setIsFormComplete}
                                />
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
                                                className="text-sm text-muted-foreground text-center"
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
                                            <span className="action-btn">Add Class</span>
                                        </>
                                    )}
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-lg p-4">
                                {!isFormComplete && (
                                    <DialogHeader className="px-6 pt-6">
                                        <DialogTitle className="text-3xl">Add Class</DialogTitle>
                                        <DialogDescription>
                                            Create a new class and add a class teacher and students
                                        </DialogDescription>
                                    </DialogHeader>
                                )}
                                <AddClassForm
                                    departmentId={department.id}
                                    className="shadow-none bg-transparent"
                                    onCompleteChange={setIsFormComplete}
                                />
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
                                                className="text-sm text-muted-foreground text-center"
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
                                <Button className="cursor-pointer" disabled={!isOnline}>
                                    {!isOnline ? (
                                        <p className="text-xs text-yellow-600 font-medium">
                                            Network error
                                        </p>
                                    ) : (
                                        <>
                                            <Plus className="h-4 w-4"/>
                                            <span className="action-btn">Add Teacher</span>
                                        </>
                                    )}
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-3xl rounded-lg p-4">
                                <DialogHeader>
                                    <DialogTitle></DialogTitle>
                                    <DialogDescription></DialogDescription>
                                </DialogHeader>
                                <AddTeacherForm departmentId={department.id}/>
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
                                                className="text-sm text-muted-foreground text-center"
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
