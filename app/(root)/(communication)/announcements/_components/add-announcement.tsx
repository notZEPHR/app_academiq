"use client"

import React, {useState} from 'react'
import {Button} from "@/components/ui/button";
import {Plus} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import AddAnnouncementForm from "./add-announcement-form";

const AddAnnouncement = () => {
    const [isFormComplete, setIsFormComplete] = useState(false);

    return (
        <div className="flex items-center justify-between">
            <Dialog onOpenChange={(open) => {
                if (!open) {
                    setIsFormComplete(false);
                }
            }}>
                <DialogTrigger asChild>
                    <Button className="cursor-pointer">
                        <Plus className="h-4 w-4"/>
                        <span className="action-btn">New Announcement</span>
                    </Button>
                </DialogTrigger>
                <DialogContent className="rounded-lg p-4">
                    {!isFormComplete && (
                        <DialogHeader className="px-6 pt-6">
                            <DialogTitle className="text-3xl">Create Announcement</DialogTitle>
                            <DialogDescription>
                                Create announcements for all or specific users
                            </DialogDescription>
                        </DialogHeader>
                    )}
                    <AddAnnouncementForm
                        className="shadow-none bg-transparent"
                        onCompleteChange={setIsFormComplete}
                    />
                </DialogContent>
            </Dialog>

        </div>
    )
}
export default AddAnnouncement
