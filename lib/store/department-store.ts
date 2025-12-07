import {create} from "zustand";

type DepartmentStore = {
    department: string,
    setDepartment: (value: string) => void
}

export const useDepartmentStore = create<DepartmentStore>((set) => ({
    department: "",
    setDepartment: (value) => set({department: value})
}))