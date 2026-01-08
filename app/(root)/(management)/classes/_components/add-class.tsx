"use client"

import React, {useState} from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {Plus} from "lucide-react";
import AddClassForm from "./add-class-form";

const AddClass = () => {
    const [isFormComplete, setIsFormComplete] = useState(false);

    return (
        <div className="flex items-center justify-between">
            {/*<div>*/}
            {/*    <h1 className="text-3xl font-bold tracking-tight">Classes</h1>*/}
            {/*    <p className="text-muted-foreground">Manage all classes and grades</p>*/}
            {/*</div>*/}
            <Dialog onOpenChange={(open) => {
                if (!open) {
                    setIsFormComplete(false);
                }
            }}>
                <DialogTrigger asChild>
                    <Button className="cursor-pointer">
                        <Plus className="h-4 w-4"/>
                        <span className="action-btn">Add Class</span>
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
                        className="shadow-none bg-transparent"
                        onCompleteChange={setIsFormComplete}
                    />
                </DialogContent>
            </Dialog>
        </div>
    )
}
export default AddClass
