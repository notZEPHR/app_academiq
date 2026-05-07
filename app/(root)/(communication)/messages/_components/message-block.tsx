"use client"

import React, {useEffect, useMemo, useState} from 'react'
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Search} from "lucide-react";
import {Input} from "@/components/ui/input";
import {Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage} from "@/components/ui/avatar";
import {useMessageStore} from "@/lib/store/message-store";
import {
    capitalizeFirstLetter,
    formatReceiver,
    formattedInbox,
    formatTimeAgo,
    getAvatarFallback,
    isRole
} from "@/lib/utils";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {getActiveUserRole, getReceivedMessages, getSentMessages} from "@/lib/actions/db-queries";
import MessageList from "@/app/(root)/(communication)/messages/_components/message-list";
import {MessageBlockSkeleton, ReceivedMessageSkeleton, SentMessageSkeleton} from "@/components/global-skeletons";
import {Message, UnreadCounts} from "@/types/utils";
import {toast} from "sonner";
import {markMessageAsRead} from "@/lib/actions/user-actions";
import {Role} from "@/lib/sidebar-data";
import {useOrgStore} from "@/lib/store/organization-store";
import {useOrganization} from "@/components/providers/organization-provider";

type InboxMessage = ReturnType<typeof formattedInbox>[number]

const MessageBlock = ({userId}: { userId: string }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [, setNow] = useState(new Date().toISOString())
    const [mounted, setMounted] = useState(false)
    const isOrgLoading = useOrgStore((state) => state.isLoading)
    const {activeOrganization} = useOrganization()

    useEffect(() => {
        const interval = setInterval(() => setNow(new Date().toISOString()), 60 * 1000);
        return () => clearInterval(interval);
    }, [])

    const orgId = activeOrganization?.id

    const {data: role} = useQuery({
        queryKey: ["user_role", orgId, userId],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!userId && !!orgId,
    })
    const user_role: Role = isRole(role) ? role : "user"

    const isAdmin = user_role === "admin"
    const selectedMessage = useMessageStore((state) => state.selectedMessage)
    const setSelectedMessage = useMessageStore((state) => state.setSelectedMessage)

    const queryClient = useQueryClient();
    const {data: received, isLoading: loadingReceived} = useQuery({
        queryKey: ["received-messages", orgId],
        queryFn: getReceivedMessages,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const {data: sent, isLoading: loadingSent} = useQuery({
        queryKey: ["sent-messages", orgId],
        queryFn: getSentMessages,
        staleTime: 7 * 24 * 60 * 60 * 1000,
        enabled: isAdmin && !!orgId,
    })

    const receivedMessages = useMemo(() => formattedInbox((received ?? []), userId), [received, userId])
    const sentMessages = useMemo(() => formattedInbox((sent ?? [])), [sent])

    const {mutate: markAsRead, isPending: markingAsRead} = useMutation({
        mutationFn: markMessageAsRead,
        mutationKey: ["mark-message-as-read"],
        onMutate: async (id) => {
            await queryClient.cancelQueries({queryKey: ["received-messages", orgId]});
            await queryClient.cancelQueries({queryKey: ["unread-counts", orgId]});

            const previousMessages = queryClient.getQueryData<Message[]>(["received-messages", orgId]);
            const previousCounts = queryClient.getQueryData<UnreadCounts>(["unread-counts", orgId]);
            queryClient.setQueryData<Message[]>(["received-messages", orgId], (old) =>
                old?.map(a =>
                    a.id === id ? {...a, isRead: true} : a
                )
            );
            queryClient.setQueryData<{ messages: number }>(["unread-counts", orgId], (old) => {
                if (!old) return old;

                const target = previousMessages?.find(a => a.id === id);
                if (!target || target.isRead) return old;
                return {
                    ...old,
                    messages: Math.max(0, old.messages - 1),
                };
            });
            return {previousMessages, previousCounts};
        },
        onSettled: () => {
            queryClient.invalidateQueries({queryKey: ["received-messages", orgId]});
            queryClient.invalidateQueries({queryKey: ["unread-counts", orgId]});
        },
        onError: (error, _id, context) => {
            console.error(error)
            if (context?.previousMessages) {
                queryClient.setQueryData(["received-messages", orgId], context.previousMessages);
            }
            if (context?.previousCounts) {
                queryClient.setQueryData(["unread-counts", orgId], context.previousCounts);
            }
            toast.error(error.message || "Failed to mark message as read. Please try again later.")
        },
    })

    const handleMessageClick = (message: InboxMessage) => {
        setSelectedMessage(message);
        // Mark message as read
        const {id} = message;
        if (!message.isRead && !markingAsRead && message.type === "received") {
            markAsRead(id)
        }
    };

    const filteredReceived = receivedMessages.filter((message) =>
        message.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        message.preview.toLowerCase().includes(searchQuery.toLowerCase()) ||
        message.sender?.name && message.sender?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredSent = sentMessages.filter((message) =>
        message.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        message.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        message.receivers?.some(r =>
            r.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    React.useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return null;

    if (isOrgLoading) {
        return (
            <MessageBlockSkeleton/>
        )
    }

    return (
        <>
            <Card className="lg:col-span-1 order-2 lg:order-1 flex flex-col">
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
                <CardContent className="p-3 sm:p-6 flex-1 overflow-hidden">
                    <Tabs defaultValue="received" className="w-full h-full flex flex-col">
                        {isAdmin && (
                            <TabsList
                                className={`grid w-full mb-4 ${isAdmin ? 'grid-cols-2' : 'grid-cols-1'} gap-2}`}>
                                <TabsTrigger value="received" className="cursor-pointer">Received</TabsTrigger>
                                <TabsTrigger value="sent" className="cursor-pointer">Sent</TabsTrigger>
                            </TabsList>
                        )}
                        <TabsContent value="received" className="flex-1 overflow-y-auto mt-0">
                            {(loadingReceived || isOrgLoading) ? (
                                <ReceivedMessageSkeleton/>
                            ) : (
                                <MessageList
                                    messagesList={filteredReceived}
                                    selectedMessage={selectedMessage}
                                    handleMessageClick={handleMessageClick}
                                />
                            )}
                        </TabsContent>
                        {isAdmin && (
                            <TabsContent value="sent" className="flex-1 overflow-y-auto mt-0">
                                {(loadingSent || isOrgLoading) ? (
                                    <SentMessageSkeleton/>
                                ) : (
                                    <MessageList
                                        messagesList={filteredSent}
                                        selectedMessage={selectedMessage}
                                        handleMessageClick={handleMessageClick}
                                    />
                                )}
                            </TabsContent>
                        )}
                    </Tabs>
                </CardContent>
            </Card>
            <Card className="lg:col-span-2 order-1 lg:order-2">
                <CardHeader>
                    <CardTitle className="text-lg sm:text-xl">
                        {selectedMessage ? selectedMessage.title : "Conversation"}
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm">
                        {selectedMessage
                            ? selectedMessage.type === 'sent'
                                ? `To: ${formatReceiver(selectedMessage.receivers?.map(r => capitalizeFirstLetter(r.name)).filter(Boolean) ?? [])} • ${formatTimeAgo(selectedMessage.time)}`
                                : `From: ${capitalizeFirstLetter(selectedMessage.sender?.name)} • ${formatTimeAgo(selectedMessage.time)}`
                            : "Select a conversation to view messages"}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {selectedMessage ? (
                        <div className="space-y-4">
                            <div className="flex items-start gap-3 sm:gap-4">
                                {selectedMessage.type === "sent" && (
                                    <AvatarGroup>
                                        {selectedMessage.receivers
                                            ?.slice(0, 2)
                                            .map((r, index) => (
                                                <Avatar key={index} size="lg">
                                                    <AvatarImage src={r.image} alt={r.name}/>
                                                    <AvatarFallback className="text-xs sm:text-sm">
                                                        {getAvatarFallback([r.name]) ?? ""}
                                                    </AvatarFallback>
                                                </Avatar>
                                            ))}
                                        {selectedMessage.receivers && selectedMessage.receivers.length > 2 && (
                                            <AvatarGroupCount>
                                                +{selectedMessage.receivers.length - 2}
                                            </AvatarGroupCount>
                                        )}
                                    </AvatarGroup>
                                )}
                                {selectedMessage.type === "received" && (
                                    <Avatar size="lg">
                                        <AvatarImage src={selectedMessage.sender.image}
                                                     alt={selectedMessage.sender.name}/>
                                        <AvatarFallback
                                            className="bg-muted">
                                            {getAvatarFallback([selectedMessage.sender?.name ?? ""])}
                                        </AvatarFallback>
                                    </Avatar>
                                )}
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <p className="text-sm sm:text-base font-semibold truncate">
                                            {selectedMessage.type === 'sent'
                                                ? formatReceiver(selectedMessage.receivers?.map(r => capitalizeFirstLetter(r.name)).filter(Boolean) ?? [])
                                                : capitalizeFirstLetter(selectedMessage.sender?.name)
                                            }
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
