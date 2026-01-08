"use client"

import React, {useState} from 'react'
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Calendar, MoreVertical, Pencil, Trash2} from "lucide-react";
import {Announcement, Priority} from "@/types/utils";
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
import {cn} from "@/lib/utils";
import {Badge} from "@/components/ui/badge";
import {priorityStatusConfig} from "@/constants/utils";
import EditAnnouncementForm from "./edit-announcement-form";
import {Role} from "@/lib/sidebar-data";

interface AnnouncementCardProps {
    announcement: Announcement;
    markAsSeen: (id: string) => void;
    user_role?: Role;
}

function PriorityBadge({priority}: { priority: Priority }) {
    const config = priorityStatusConfig[priority];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

const AnnouncementCards = ({announcement, markAsSeen, user_role}: AnnouncementCardProps) => {
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleDelete = () => {
        setDeleteDialogOpen(false);
    };

    const handleAnnouncementClick = (announcement: Announcement) => {
        if (announcement.unread) {
            markAsSeen(announcement.id)
        }
    };

    const handleEditClick = () => {
        setDropdownOpen(false);
        setEditDialogOpen(true);
    };

    return (
        <>
            <div className="cursor-pointer hover:shadow-lg rounded-lg h-fit relative min-w-60">
                <Card onClick={() => handleAnnouncementClick(announcement)}>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>{announcement.name}</span>
                            {user_role === "admin" && (
                                <div className="flex items-center gap-2">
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
                            )}
                        </CardTitle>
                        <CardDescription>
                                    <span className="flex items-center gap-2">
                                      <Calendar className="h-4 w-4"/>
                                        {announcement.date}
                                    </span>
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex justify-between items-center">
                            <PriorityBadge priority={announcement.priority}/>
                            {announcement.unread && (
                                <div className="absolute top-3 right-3 flex h-2 w-2">
                                    <Badge
                                        className="absolute inline-flex h-2 w-2 p-0 rounded-full bg-primary shrink-0 animate-ping"/>
                                    <Badge
                                        className="relative inline-flex h-2 w-2 p-0 rounded-full bg-primary shrink-0"/>
                                </div>
                            )}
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
                            announcement &quot;{announcement.name}&quot;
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
                        <DialogTitle className="text-3xl">Edit Announcement</DialogTitle>
                        <DialogDescription>
                            Update announcement information
                        </DialogDescription>
                    </DialogHeader>
                    <EditAnnouncementForm
                        initialData={announcement}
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
export default AnnouncementCards
