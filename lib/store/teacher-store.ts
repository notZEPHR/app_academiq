import {create} from "zustand";
import {TeacherBundle, TeacherProfile} from "@/app/(root)/(management)/teachers/[id]/_components/mock-data";

type TeacherStore = {
    data: TeacherBundle | null,
    open: boolean;
    setInitialData: (d: TeacherBundle) => void;
    openDialog: () => void;
    closeDialog: () => void;
    updateTeacher: (updated: TeacherProfile) => void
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