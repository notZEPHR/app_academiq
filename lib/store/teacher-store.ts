import {create} from "zustand";
import {TeacherInfo} from "@/types/utils";

type TeacherStore = {
    data: TeacherInfo | null,
    open: boolean;
    setInitialData: (d: TeacherInfo) => void;
    openDialog: () => void;
    closeDialog: () => void;
    updateTeacher: (updated: TeacherInfo) => void
}

export const useTeacherStore = create<TeacherStore>((set) => ({
    data: null,
    open: false,
    setInitialData: (d) => set({data: d}),
    openDialog: () => set({open: true}),
    closeDialog: () => set({open: false}),
    updateTeacher: (updated) =>
        set((state) => ({
            data: state.data
                ? {...state.data, teacher: {...updated}}
                : null,
            open: false,
        })),
}));