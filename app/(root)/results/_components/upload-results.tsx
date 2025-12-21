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
import UploadResultForm from "@/app/(root)/results/_components/upload-results-form";

const UploadResults = () => {
    const [isFormComplete, setIsFormComplete] = useState(false);

    return (
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Results</h1>
                <p className="text-muted-foreground">
                    View and manage examination results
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
                        <span className="action-btn">Upload Results</span>
                    </Button>
                </DialogTrigger>
                <DialogContent className="rounded-lg p-6 max-w-xl space-y-4">
                    {!isFormComplete && (
                        <DialogHeader>
                            <DialogTitle className="text-3xl">Upload Results</DialogTitle>
                            <DialogDescription>
                                Add exam type, download the excel template, fill it and upload.
                            </DialogDescription>
                        </DialogHeader>
                    )}
                    <UploadResultForm
                        className="shadow-none bg-transparent"
                        onCompleteChange={setIsFormComplete}
                    />
                </DialogContent>
            </Dialog>


        </div>
    )
}
export default UploadResults
