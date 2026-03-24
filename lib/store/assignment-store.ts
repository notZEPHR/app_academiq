import {create} from "zustand";
import {Assignment} from "@/types/utils";

type AssignmentStore = {
    assignment: Assignment | null,
    open: boolean;
    setAssignment: (c: Assignment) => void
    openDialog: () => void;
    closeDialog: () => void;
}

export const useAssignmentStore = create<AssignmentStore>((set) => ({
    assignment: null,
    open: false,
    setAssignment: (c) => set({assignment: c}),
    openDialog: () => set({open: true}),
    closeDialog: () => set({open: false}),
}))