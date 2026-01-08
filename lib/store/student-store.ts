import {create} from "zustand";
import {StudentBundle, StudentProfile} from "@/app/(root)/(management)/students/[id]/_components/mock-data";

type StudentStore = {
    data: StudentBundle | null,
    open: boolean;
    setInitialData: (d: StudentBundle) => void;
    openDialog: () => void;
    closeDialog: () => void;
    updateStudent: (updated: StudentProfile) => void
}

export const useStudentStore = create<StudentStore>((set) => ({
    data: null,
    open: false,
    setInitialData: (d) => set({data: d}),
    openDialog: () => set({open: true}),
    closeDialog: () => set({open: false}),
    updateStudent: (updated) =>
        set((state) => ({
            data: state.data
                ? {...state.data, student: {...updated}}
                : null,
            open: false,
        })),
}));