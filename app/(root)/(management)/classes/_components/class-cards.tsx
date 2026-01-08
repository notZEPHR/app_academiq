"use client"

import React, {useState} from 'react'
import {Class} from "@/types/utils";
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
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import EditClassForm from "./edit-class-form";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from "@/components/ui/dropdown-menu";
import {Button} from "@/components/ui/button";
import {MoreVertical, Pencil, Trash2, Users} from "lucide-react";
import {Role} from "@/lib/sidebar-data";

interface ClassCardsProps {
    classItem: Class;
    user_role?: Role;
}

const ClassCards = ({classItem, user_role}: ClassCardsProps) => {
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
            <div className="cursor-pointer hover:shadow-lg rounded-lg relative min-w-[250px]">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>{classItem.name}</span>
                            <div className="flex items-center gap-2">
                                <Badge>{classItem.department}</Badge>
                                {(user_role === "admin" || user_role === "secretary") && (
                                    <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="cursor-pointer h-8 w-8">
                                                <MoreVertical className="h-4 w-4"/>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="pt-2">
                                            <DropdownMenuItem
                                                className="cursor-pointer"
                                                onClick={handleEditClick}
                                            >
                                                <Pencil className="text-muted-foreground mr-2 h-4 w-4"/>
                                                Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                className="cursor-pointer text-destructive"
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
                                )}
                            </div>
                        </CardTitle>
                        <CardDescription>{classItem.teacher}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Users className="h-4 w-4 text-muted-foreground"/>
                                <span className="text-sm">{classItem.students} Students</span>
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
                            class &quot;{classItem.name}&quot;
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
                        <DialogTitle className="text-3xl">Edit Class</DialogTitle>
                        <DialogDescription>
                            Update class information
                        </DialogDescription>
                    </DialogHeader>
                    <EditClassForm
                        initialData={classItem}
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
export default ClassCards
