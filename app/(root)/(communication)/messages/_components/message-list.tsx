import React from 'react'
import {Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage} from "@/components/ui/avatar";
import {capitalizeFirstLetter, formatReceiver, formattedInbox, formatTimeAgo, getAvatarFallback} from "@/lib/utils";
import {Badge} from "@/components/ui/badge";

type InboxMessage = ReturnType<typeof formattedInbox>[number]

interface MessageListProps {
    messagesList: InboxMessage[];
    selectedMessage: InboxMessage | null;
    handleMessageClick: (message: InboxMessage) => void;
}

const MessageList = ({messagesList, selectedMessage, handleMessageClick}: MessageListProps) => {

    return (
        <div className="max-h-[50vh] overflow-y-auto space-y-2">
            {messagesList.length === 0 ? (
                <div className="text-center py-8 text-sm text-muted-foreground">
                    No messages found
                </div>
            ) : (
                messagesList.map((message) => (
                    <div
                        key={message.id}
                        onClick={() => handleMessageClick(message)}
                        className={`flex items-center gap-2 sm:gap-3 rounded-lg p-2 sm:p-3 cursor-pointer transition-colors hover:bg-accent/50 ${
                            selectedMessage?.id === message.id
                                ? "bg-accent"
                                : !message.isRead && message.type === 'received'
                                    ? "bg-accent/30"
                                    : ""
                        }`}
                    >
                        {message.type === "sent" && (
                            <AvatarGroup>
                                {message.receivers
                                    ?.slice(0, 2)
                                    .map((r, index) => (
                                        <Avatar key={index} size="lg">
                                            <AvatarImage src={r.image} alt={r.name}/>
                                            <AvatarFallback className={`text-xs sm:text-sm ${
                                                selectedMessage?.id === message.id
                                                    ? "bg-muted"
                                                    : "bg-background"
                                            }`}>
                                                {getAvatarFallback([r.name]) ?? ""}
                                            </AvatarFallback>
                                        </Avatar>
                                    ))}
                                {message.receivers && message.receivers.length > 2 && (
                                    <AvatarGroupCount>
                                        +{message.receivers.length - 2}
                                    </AvatarGroupCount>
                                )}
                            </AvatarGroup>
                        )}
                        {message.type === "received" && (
                            <Avatar size="lg">
                                <AvatarImage src={message.sender.image} alt={message.sender.name}/>
                                <AvatarFallback className={`text-xs sm:text-sm ${
                                    selectedMessage?.id === message.id
                                        ? "bg-muted"
                                        : "bg-background"
                                }`}>
                                    {getAvatarFallback([message.sender?.name ?? ""])}
                                </AvatarFallback>
                            </Avatar>
                        )}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                                <p className={`text-xs sm:text-sm truncate ${!message.isRead && message.type === 'received' ? "font-bold" : "font-medium"}`}>
                                    {message.type === 'sent'
                                        ? `To: ${formatReceiver(message.receivers?.map(r => capitalizeFirstLetter(r.name)).filter(Boolean) ?? [])}`
                                        : `From: ${capitalizeFirstLetter(message.sender?.name)}`}
                                </p>
                                {!message.isRead && message.type === 'received' && (
                                    <Badge className="h-2 w-2 p-0 rounded-full bg-primary shrink-0"/>
                                )}
                            </div>
                            <p className={`text-xs truncate mt-0.5 ${!message.isRead && message.type === 'received' ? "text-foreground font-medium" : "text-muted-foreground"}`}>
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
    )
}
export default MessageList
