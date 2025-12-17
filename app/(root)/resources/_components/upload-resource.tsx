"use client"

import React, {useState} from 'react'
import {Button} from "@/components/ui/button";
import {Upload} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import UploadResourceForm from "@/app/(root)/resources/_components/upload-resource-form";

const UploadResource = () => {
    const [isFormComplete, setIsFormComplete] = useState(false);

    return (
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">
                    Resources Library
                </h1>
                <p className="text-muted-foreground">
                    Manage educational resources and materials
                </p>
            </div>
            <Dialog onOpenChange={(open) => {
                if (!open) {
                    setIsFormComplete(false);
                }
            }}>
                <DialogTrigger asChild>
                    <Button className="cursor-pointer">
                        <Upload className="h-4 w-4"/>
                        <span className="action-btn">Upload Resource</span>
                    </Button>
                </DialogTrigger>
                <DialogContent className="rounded-lg p-6 max-w-xl space-y-4">
                    {!isFormComplete && (
                        <DialogHeader className="space-y-1">
                            <DialogTitle>Upload Resource</DialogTitle>
                            <DialogDescription>
                                Upload a new resource
                            </DialogDescription>
                        </DialogHeader>
                    )}
                    <UploadResourceForm
                        className="shadow-none bg-transparent"
                        onCompleteChange={setIsFormComplete}
                    />
                </DialogContent>
            </Dialog>
        </div>
    )
}
export default UploadResource
