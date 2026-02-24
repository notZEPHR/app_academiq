import {create} from "zustand";
import {Class} from "@/types/utils";

type ClassStore = {
    class: Class | null,
    open: boolean;
    setClass: (c: Class) => void
    openDialog: () => void;
    closeDialog: () => void;
}

export const useClassStore = create<ClassStore>((set) => ({
    class: null,
    open: false,
    setClass: (c) => set({class: c}),
    openDialog: () => set({open: true}),
    closeDialog: () => set({open: false}),
}))