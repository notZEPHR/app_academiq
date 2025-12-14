import {create} from "zustand";

type AnnouncementStore = {
    announcements: number | null,
    setAnnouncements: (value: number | null) => void
}

export const useAnnouncementStore = create<AnnouncementStore>((set) => ({
    announcements: null,
    setAnnouncements: (value) => set({announcements: value})
}))