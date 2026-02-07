import {create} from "zustand";
import {StudentInfo} from "@/types/utils";

type StudentStore = {
    data: StudentInfo | null,
    open: boolean;
    setInitialData: (d: StudentInfo | undefined) => void;
    openDialog: () => void;
    closeDialog: () => void;
    updateStudent: (updated: StudentInfo) => void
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