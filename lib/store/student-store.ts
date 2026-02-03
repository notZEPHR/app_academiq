import {create} from "zustand";
import {StudentProfile} from "@/app/(root)/(management)/students/[id]/_components/mock-data";
import {StudentInfo} from "@/types/utils";

type StudentStore = {
    data: StudentInfo | null,
    open: boolean;
    setInitialData: (d: StudentInfo | undefined) => void;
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