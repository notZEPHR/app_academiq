import {create} from "zustand";
import {Department} from "@/types/utils";

type DepartmentStore = {
    data: Department | null,
    open: boolean;
    setInitialData: (d: Department) => void;
    openDialog: () => void;
    closeDialog: () => void;
    updateDepartment: (updated: Department) => void
}

export const useDepartmentStore = create<DepartmentStore>((set) => ({
    data: null,
    open: false,
    setInitialData: (d) => set({data: d}),
    openDialog: () => set({open: true}),
    closeDialog: () => set({open: false}),
    updateDepartment: (updated) =>
        set((state) => ({
            data: state.data
                ? {...state.data, department: {...updated}}
                : null,
            open: false,
        })),
}))