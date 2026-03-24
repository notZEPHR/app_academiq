import {create} from "zustand";
import {Announcement} from "@/types/utils";

type AnnouncementStore = {
    announcement: Announcement | null,
    open: boolean;
    setAnnouncement: (c: Announcement) => void
    openDialog: () => void;
    closeDialog: () => void;
}

export const useAnnouncementStore = create<AnnouncementStore>((set) => ({
    announcement: null,
    open: false,
    setAnnouncement: (c) => set({announcement: c}),
    openDialog: () => set({open: true}),
    closeDialog: () => set({open: false}),
}))