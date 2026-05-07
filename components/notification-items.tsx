"use client"

import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Calendar} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import Link from "next/link";
import {Notification} from "@/types/utils";
import {Route} from "next";
import {formatTimeAgo} from "@/lib/utils";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {markNotificationAsRead} from "@/lib/actions/user-actions";
import {toast} from "sonner";

interface NotificationItemProps {
    notification: Notification;
    className?: string;
    orgId?: string;
}

const NotificationItems = ({notification, className, orgId}: NotificationItemProps) => {
    const queryClient = useQueryClient();

    const {mutate} = useMutation({
        mutationKey: ["mark-as-read", orgId],
        mutationFn: (id: string) => markNotificationAsRead(id),
        onMutate: async (id) => {
            await queryClient.cancelQueries({queryKey: ["notifications", orgId]});
            const previous = queryClient.getQueryData<Notification[]>(["notifications", orgId]);
            queryClient.setQueryData<Notification[]>(["notifications", orgId], (old) =>
                old?.map((n) => n.id === id ? {...n, read: true} : n),
            );
            return {previous};
        },
        onError: (error, _variables, context) => {
            console.error(error)
            if (context?.previous) {
                queryClient.setQueryData(["notifications", orgId], context?.previous)
            }
            toast.error(error.message || "Failed to mark notification as read.")
        },
    })

    return (
        <div className={className}>
            <Card className="relative">
                {!notification.read && (
                    <div className="absolute top-5 right-5 flex h-2 w-2">
                        <Badge
                            className="absolute inline-flex h-2 w-2 p-0 rounded-full bg-primary shrink-0 animate-ping"/>
                        <Badge
                            className="relative inline-flex h-2 w-2 p-0 rounded-full bg-primary shrink-0"/>
                    </div>
                )}
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        {notification.title}
                    </CardTitle>
                    <CardDescription>{notification.description}</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground"/>
                            <span className="text-sm">{formatTimeAgo(notification.createdAt)}</span>
                        </div>
                        <Button
                            variant="ghost"
                            onClick={() => mutate(notification.id)}
                            asChild
                        >
                            <Link href={notification.href as Route ?? "/"}
                                  className="text-primary hover:text-primary">View</Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
export default NotificationItems
