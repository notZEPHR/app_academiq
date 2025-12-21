"use client"

import React, {useState} from 'react'
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {Calendar, MoreVertical, Pencil, Trash2} from "lucide-react";
import {Exam, ExamStatus} from "@/types/utils";
import {examStatusConfig} from "@/constants/utils";
import {cn} from "@/lib/utils";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {Button} from "@/components/ui/button";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import EditExamForm from "./edit-exam-form";

interface ExamCardProps {
    examItem: Exam;
}

function StatusBadge({status}: { status: ExamStatus }) {
    const config = examStatusConfig[status];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

const ExamCards = ({examItem}: ExamCardProps) => {
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleDelete = () => {
        console.log("This will delete the exam");
        setDeleteDialogOpen(false);
    };

    const handleEditClick = () => {
        setDropdownOpen(false);
        setEditDialogOpen(true);
    };

    return (
        <>
            <div className="cursor-pointer hover:shadow-lg rounded-lg h-fit relative min-w-60">
                <Card key={examItem.id}>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>{examItem.name}</span>
                            <div className="flex items-center gap-2">
                                <StatusBadge status={examItem.status}/>
                                <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="cursor-pointer h-8 w-8">
                                            <MoreVertical className="h-4 w-4"/>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                            className="cursor-pointer"
                                            onClick={handleEditClick}
                                        >
                                            <Pencil className="text-muted-foreground mr-2 h-4 w-4"/>
                                            Edit
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            className="text-destructive cursor-pointer"
                                            onClick={() => {
                                                setDropdownOpen(false);
                                                setDeleteDialogOpen(true);
                                            }}
                                        >
                                            <Trash2 className="mr-2 h-4 w-4"/>
                                            Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </CardTitle>
                        <CardDescription>{examItem.class}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-muted-foreground"/>
                                <span className="text-sm">{examItem.date}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the
                            exam &quot;{examItem.name}&quot;
                            and remove all associated data.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive cursor-pointer text-white hover:bg-destructive/90"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader className="px-6 pt-6">
                        <DialogTitle className="text-3xl">Edit Exam</DialogTitle>
                        <DialogDescription>
                            Update exam information
                        </DialogDescription>
                    </DialogHeader>
                    <EditExamForm
                        initialData={examItem}
                        onCompleteChange={(complete) => {
                            if (complete) {
                                setEditDialogOpen(false);
                            }
                        }}
                    />
                </DialogContent>
            </Dialog>
        </>
    )
}
export default ExamCards
