import React from 'react'
import {Button} from "@/components/ui/button";
import {Ban, Bell, BellRing, CheckCheck, Filter, X} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {ScrollArea} from "@/components/ui/scroll-area";
import NotificationItems from "@/components/notification-items";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip";
import {useNotificationStore} from "@/lib/store/notifications-store";

interface NotificationDialogProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

const NotificationDialog = ({isOpen, setIsOpen}: NotificationDialogProps) => {
    const notifications = useNotificationStore((state) => state.notifications);
    const filter = useNotificationStore((state) => state.filter);
    const setFilter = useNotificationStore((state) => state.setFilter);
    const markAllAsRead = useNotificationStore((state) => state.markAllAsRead);
    const clearAll = useNotificationStore((state) => state.clearAll);


    const unreadCount = notifications.filter((n) => !n.read).length;

    const visibleNotifications =
        filter === "unread"
            ? notifications.filter((n) => !n.read)
            : notifications;

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="relative cursor-pointer"
                >
                    <Bell className="h-5 w-5"/>
                    {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 flex h-2 w-2">
                            <span
                                className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-100 p-0">
                <div className="p-4 border-b">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <h4 className="font-bold text-xl">Notifications</h4>
                            {unreadCount > 0 && (
                                <Badge variant="default" className="text-xs">
                                    {unreadCount > 9 ? "9+ new" : `${unreadCount} new`}
                                </Badge>
                            )}
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => setIsOpen(false)}
                        >
                            <X className="h-4 w-4"/>
                        </Button>
                    </div>
                </div>

                <div className="flex justify-between px-6 pt-4">
                    <Button
                        variant="outline"
                        size="lg"
                        className="cursor-pointer"
                        onClick={() =>
                            setFilter(filter === "unread" ? "all" : "unread")
                        }
                    >
                        <Filter className="h-4 w-4"/>
                        {filter === "unread" ? "All" : "Unread"}

                    </Button>
                    {unreadCount > 0 && (
                        <Button
                            variant="outline"
                            size="lg"
                            className="cursor-pointer"
                            onClick={markAllAsRead}
                        >
                            <CheckCheck className="h-4 w-4"/>
                            Mark all as read

                        </Button>
                    )}
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="lg"
                                className="cursor-pointer"
                                onClick={clearAll}
                                disabled={notifications.length === 0}
                            >
                                <Ban className="h-4 w-4"/>

                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Clear</TooltipContent>
                    </Tooltip>
                </div>

                <div className="p-4">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-2 h-96">
                            <BellRing className="h-20 w-20 p-0"/>
                            <h1 className="text-2xl font-bold">No notifications</h1>
                            <p>New notifications will appear here.</p>
                        </div>
                    ) : visibleNotifications.length === 0 && filter === "unread" ? (
                        <div className="flex flex-col items-center justify-center gap-2 h-96">
                            <BellRing className="h-20 w-20 p-0"/>
                            <h1 className="text-2xl font-bold">All caught up!</h1>
                            <p>You have no unread notifications.</p>
                        </div>
                    ) : (
                        <ScrollArea className="flex flex-col gap-10 h-96">
                            {visibleNotifications.map((notification) => (
                                <div key={notification.id} className="p-2">
                                    <NotificationItems notification={notification}/>
                                </div>
                            ))}
                        </ScrollArea>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}
export default NotificationDialog
