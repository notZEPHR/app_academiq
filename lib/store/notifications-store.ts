import {create} from "zustand";
import {Notification} from "@/types/utils";
import {formatTimeAgo} from "@/lib/utils";

type NotificationFilter = "all" | "unread";

type NotificationStore = {
    notifications: Notification[] | null;
    loading: boolean;
    setLoading: (value: boolean) => void;
    setNotifications: (notifications: Notification[]) => void;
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
            type: "announcement",
            title: "Welcome",
            description: "Greetings from your team",
            href: "/announcements",
            createdAt: formatTimeAgo("2026-04-11 14:16:36.682"),
            read: false,
        },
        {
            id: "2",
            type: "message",
            title: "New message",
            description: "You have a new message",
            href: "/messages",
            createdAt: formatTimeAgo("2026-04-08 22:27:36.682"),
            read: false,
        },
        {
            id: "3",
            type: "announcement",
            title: "NECTA Exams",
            description: "Schedule for the upcoming national examinations",
            href: "/announcements",
            createdAt: formatTimeAgo("2026-04-08 22:27:36.682"),
            read: false,
        },
        {
            id: "4",
            type: "message",
            title: "New message",
            description: "You have a new message",
            href: "/messages",
            createdAt: formatTimeAgo("2026-04-08 22:27:36.682"),
            read: false,
        },
        {
            id: "5",
            type: "announcement",
            title: "Welcome",
            description: "Greetings from your team",
            href: "/announcements",
            createdAt: formatTimeAgo("2026-04-08 22:27:36.682"),
            read: false,
        },
        {
            id: "6",
            type: "message",
            title: "New message",
            description: "You have a new message",
            href: "/messages",
            createdAt: formatTimeAgo("2026-04-08 22:27:36.682"),
            read: false,
        },
    ],
    loading: false,
    setLoading: (loading) => set({loading}),
    setNotifications: (notifications) => set({notifications}),
    filter: "all",
    setFilter: (filter) => set({filter}),
    markAsRead: (id) =>
        set((state) => ({
            notifications: state.notifications?.map((n) =>
                n.id === id ? {...n, read: true} : n
            ),
        })),
    markAllAsRead: () =>
        set((state) => ({
            notifications: state.notifications?.map((n) => ({
                ...n,
                read: true,
            })),
        })),
    clearAll: () => set({notifications: []})
}))