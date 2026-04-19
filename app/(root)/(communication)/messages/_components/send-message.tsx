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
import {useSearchParams} from "next/navigation";
import {useNetwork} from "@/components/providers/network-provider";


const SendMessage = () => {
    const [open, setOpen] = useState(false)
    const [isFormComplete, setIsFormComplete] = useState(false);
    const {isOnline} = useNetwork();

    const searchParams = useSearchParams()
    const id = searchParams.get('recipient')

    React.useEffect(() => {
        if (id) {
            setOpen(true)
        }
    }, [searchParams, id])

    return (
        <div className="flex items-center justify-between">
            <Dialog
                open={open}
                onOpenChange={(value) => {
                    setOpen(value);
                    if (!value) {
                        setIsFormComplete(false);
                    }
                }
                }>
                <DialogTrigger asChild>
                    <Button className="cursor-pointer" disabled={!isOnline}>
                        {!isOnline ? (
                            <p className="text-xs text-yellow-600 font-medium">
                                Network error
                            </p>
                        ) : (
                            <>
                                <Send className="h-4 w-4"/>
                                <span className="action-btn">New Message</span>
                            </>
                        )}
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
                        id={id}
                        className="shadow-none bg-transparent"
                        onCompleteChange={setIsFormComplete}
                    />
                </DialogContent>
            </Dialog>
        </div>
    )
}
export default SendMessage
