"use client"

import React, {useEffect, useState} from 'react'
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Search} from "lucide-react";
import {Input} from "@/components/ui/input";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {Badge} from "@/components/ui/badge";
import {Message} from "@/types/utils";
import {useMessageStore} from "@/lib/store/message-store";
import {formatReceiver, formatTimeAgo, getAvatarFallback} from "@/lib/utils";


const MessageBlock = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [now, setNow] = useState(new Date().toISOString())

    useEffect(() => {
        const interval = setInterval(() => setNow(new Date().toISOString()), 60 * 1000);
        return () => clearInterval(interval);
    }, [])

    const selectedMessage = useMessageStore((state) => state.selectedMessage)
    const setSelectedMessage = useMessageStore((state) => state.setSelectedMessage)
    const messages = useMessageStore((state) => state.messages)
    const markAsRead = useMessageStore((state) => state.markAsRead)

    const handleMessageClick = (message: Message) => {
        setSelectedMessage(message);
        // Mark message as read
        if (message.unread) {
            markAsRead(message.id)
        }
    };

    const filteredMessages = messages.filter((message) =>
        message.receiver.some((r) => r.toLowerCase().includes(searchQuery.toLowerCase())) ||
        message.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        message.preview.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <>
            <Card className="lg:col-span-1 order-2 lg:order-1">
                <CardHeader className="pb-3">
                    <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
                        <Input
                            placeholder="Search messages..."
                            className="pl-8"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent className="p-3 sm:p-6">
                    <div className="space-y-2">
                        {filteredMessages.length === 0 ? (
                            <div className="text-center py-8 text-sm text-muted-foreground">
                                No messages found
                            </div>
                        ) : (
                            filteredMessages.map((message) => (
                                <div
                                    key={message.id}
                                    onClick={() => handleMessageClick(message)}
                                    className={`flex items-center gap-2 sm:gap-3 rounded-lg p-2 sm:p-3 cursor-pointer transition-colors hover:bg-accent ${
                                        message.unread
                                            ? "bg-accent"
                                            : selectedMessage?.id === message.id
                                                ? "bg-muted"
                                                : ""
                                    }`}
                                >
                                    <Avatar className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                                        <AvatarImage></AvatarImage>
                                        <AvatarFallback className="text-xs sm:text-sm">
                                            {getAvatarFallback(message.receiver)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-xs sm:text-sm font-medium truncate">
                                                {formatReceiver(message.receiver)}
                                            </p>
                                            {message.unread && (
                                                <Badge className="h-2 w-2 p-0 rounded-full bg-primary shrink-0"/>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                                            {message.preview}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            {formatTimeAgo(message.time)}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </CardContent>
            </Card>
            <Card className="lg:col-span-2 order-1 lg:order-2">
                <CardHeader>
                    <CardTitle className="text-lg sm:text-xl">
                        {selectedMessage ? selectedMessage.title : "Conversation"}
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm">
                        {selectedMessage
                            ? `To: ${formatReceiver(selectedMessage.receiver)} • ${formatTimeAgo(selectedMessage.time)}`
                            : "Select a conversation to view messages"}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {selectedMessage ? (
                        <div className="space-y-4">
                            <div className="flex items-start gap-3 sm:gap-4">
                                <Avatar className="h-10 w-10 sm:h-12 sm:w-12 shrink-0">
                                    <AvatarFallback
                                        className="bg-muted">{getAvatarFallback(selectedMessage.receiver)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <p className="text-sm sm:text-base font-semibold truncate">
                                            {formatReceiver(selectedMessage.receiver)}
                                        </p>
                                        <span className="text-xs text-muted-foreground">
                                                    {formatTimeAgo(selectedMessage.time)}
                                                </span>
                                    </div>
                                    <div className="bg-muted rounded-lg p-3 sm:p-4">
                                        <p className="text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                                            {selectedMessage.body}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div
                            className="flex h-[300px] sm:h-[400px] items-center justify-center text-muted-foreground text-sm sm:text-base">
                            Select a conversation to start messaging
                        </div>
                    )}
                </CardContent>
            </Card>
        </>
    )
}
export default MessageBlock
