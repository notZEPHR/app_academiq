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
import UploadResourceForm from "./upload-resource-form";

const UploadResource = () => {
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
                        <Upload className="h-4 w-4"/>
                        <span className="action-btn">Upload Resource</span>
                    </Button>
                </DialogTrigger>
                <DialogContent className="rounded-lg p-6 max-w-xl space-y-4">
                    {!isFormComplete && (
                        <DialogHeader>
                            <DialogTitle className="text-3xl">Upload Resource</DialogTitle>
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
