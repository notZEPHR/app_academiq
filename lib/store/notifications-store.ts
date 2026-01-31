import {create} from "zustand";
import {Notification} from "@/types/utils";

type NotificationFilter = "all" | "unread";

type NotificationStore = {
    notifications: Notification[];
    filter: NotificationFilter;
    setFilter: (filter: NotificationFilter) => void;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    clearAll: () => void;
};

export const useNotificationStore = create<NotificationStore>((set) => ({
    notifications: [
        {
            id: "1",
            type: "announcementSchema",
            title: "Welcome",
            description: "Greetings from your team",
            href: "/announcements",
            createdAt: "2025-10-10",
            read: false,
        },
        {
            id: "2",
            type: "message",
            title: "New message",
            description: "You have a new message",
            href: "/messages",
            createdAt: "2025-10-11",
            read: false,
        },
    ],

    filter: "all",
    setFilter: (filter) => set({filter}),
    markAsRead: (id) =>
        set((state) => ({
            notifications: state.notifications.map((n) =>
                n.id === id ? {...n, read: true} : n
            ),
        })),
    markAllAsRead: () =>
        set((state) => ({
            notifications: state.notifications.map((n) => ({
                ...n,
                read: true,
            })),
        })),
    clearAll: () => set({notifications: []})
}))