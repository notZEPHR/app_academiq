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
import EditAnnouncementForm from "@/app/(root)/announcements/_components/edit-announcement-form";

interface AnnouncementCardProps {
    announcementItem: Announcement;
}

function PriorityBadge({priority}: { priority: Priority }) {
    const config = priorityStatusConfig[priority];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

const AnnouncementCards = ({announcementItem}: AnnouncementCardProps) => {
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleDelete = () => {
        console.log("This will delete the announcement");
        setDeleteDialogOpen(false);
    };

    const handleEditClick = () => {
        setDropdownOpen(false);
        setEditDialogOpen(true);
    };

    return (
        <>
            <div className="cursor-pointer hover:shadow-lg rounded-lg h-fit relative min-w-60">
                <Card key={announcementItem.id}>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>{announcementItem.name}</span>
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
                        </CardTitle>
                        <CardDescription>
                            <span className="flex items-center gap-2">
                              <Calendar className="h-4 w-4"/>
                                {announcementItem.date}
                            </span>
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <PriorityBadge priority={announcementItem.priority}/>
                    </CardContent>
                </Card>
            </div>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the
                            announcement &quot;{announcementItem.name}&quot;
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
                    <DialogHeader>
                        <DialogTitle>Edit Announcement</DialogTitle>
                        <DialogDescription>
                            Update announcement information
                        </DialogDescription>
                    </DialogHeader>
                    <EditAnnouncementForm
                        initialData={announcementItem}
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
