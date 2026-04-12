"use client"

import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Calendar} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import Link from "next/link";
import {Notification} from "@/types/utils";
import {useNotificationStore} from "@/lib/store/notifications-store";
import {Route} from "next";
import {formatTimeAgo} from "@/lib/utils";

interface NotificationItemProps {
    notification: Notification;
    className?: string;
}

const NotificationItems = ({notification, className}: NotificationItemProps) => {
    const markAsRead = useNotificationStore((state) => state.markAsRead);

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
                            onClick={() => markAsRead(notification.id)}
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
