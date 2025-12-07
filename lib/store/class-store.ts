import {create} from "zustand";

type ClassStore = {
    class: string,
    setClass: (value: string) => void
}

export const useClassStore = create<ClassStore>((set) => ({
    class: "",
    setClass: (value) => set({class: value})
}))