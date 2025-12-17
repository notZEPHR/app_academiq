// import {create} from "zustand";
//
// type AnnouncementStore = {
//     announcements: number | null,
//     setAnnouncements: (value: number | null) => void
// }
//
// export const useAnnouncementStore = create<AnnouncementStore>((set) => ({
//     announcements: null,
//     setAnnouncements: (value) => set({announcements: value})
// }))

import {create} from "zustand";
import {Announcement} from "@/types/utils";
import {mockAnnouncements} from "@/constants/utils";

type AnnouncementStore = {
    announcements: Announcement[],
    addAnnouncements: (announcement: Announcement) => void,
    markAsSeen: (id: string) => void,
}

export const useAnnouncementStore = create<AnnouncementStore>((set) => ({
    announcements: mockAnnouncements,
    addAnnouncements: (announcement) =>
        set((state) => ({
            announcements: [announcement, ...state.announcements],
        })),
    markAsSeen: (id) => set((state) => ({
        announcements: state.announcements.map((ann) =>
            ann.id === id ? {...ann, unread: false} : ann
        )
    })),
}))