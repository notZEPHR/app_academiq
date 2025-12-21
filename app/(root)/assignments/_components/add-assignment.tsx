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
import AddAssignmentForm from "./add-assignment-form";

const AddAssignment = () => {

    const [isFormComplete, setIsFormComplete] = useState(false);

    return (
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Assignments</h1>
                <p className="text-muted-foreground">
                    Create and manage student assignments
                </p>
            </div>
            <Dialog onOpenChange={(open) => {
                if (!open) {
                    setIsFormComplete(false);
                }
            }}>
                <DialogTrigger asChild>
                    <Button className="cursor-pointer">
                        <Plus className="h-4 w-4"/>
                        <span className="action-btn">Create Assignment</span>
                    </Button>
                </DialogTrigger>
                <DialogContent className="rounded-lg p-4">
                    {!isFormComplete && (
                        <DialogHeader className="px-6 pt-6">
                            <DialogTitle className="text-3xl">Add Assignment</DialogTitle>
                            <DialogDescription>
                                Add class assignments
                            </DialogDescription>
                        </DialogHeader>
                    )}
                    <AddAssignmentForm
                        className="shadow-none bg-transparent"
                        onCompleteChange={setIsFormComplete}
                    />
                </DialogContent>
            </Dialog>

        </div>
    )
}
export default AddAssignment
