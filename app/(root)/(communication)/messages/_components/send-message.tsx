"use client"

import React, {useState} from 'react'
import {Button} from "@/components/ui/button";
import {Send} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import SendMessageForm from "./send-message-form";


const SendMessage = () => {
    const [isFormComplete, setIsFormComplete] = useState(false);

    return (
        <div className="flex items-center justify-between">
            <Dialog onOpenChange={(open) => {
                if (!open) {
                    setIsFormComplete(false);
                }
            }}>
                <DialogTrigger asChild>
                    <Button className="cursor-pointer"
                    >
                        <Send className="h-4 w-4"/>
                        <span className="action-btn">New Message</span>
                    </Button>
                </DialogTrigger>
                <DialogContent className="rounded-lg p-4">
                    {!isFormComplete && (
                        <DialogHeader className="px-6 pt-6">
                            <DialogTitle className="text-3xl">New Message</DialogTitle>
                            <DialogDescription>
                                Send a message to teachers, students, or parents
                            </DialogDescription>
                        </DialogHeader>
                    )}
                    <SendMessageForm
                        className="shadow-none bg-transparent"
                        onCompleteChange={setIsFormComplete}
                    />
                </DialogContent>
            </Dialog>
        </div>
    )
}
export default SendMessage
