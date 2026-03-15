import {create} from "zustand";
import {Exam} from "@/types/utils";

type ExamStore = {
    exam: Exam | null,
    open: boolean;
    setExam: (c: Exam) => void
    openDialog: () => void;
    closeDialog: () => void;
}

export const useExamStore = create<ExamStore>((set) => ({
    exam: null,
    open: false,
    setExam: (c) => set({exam: c}),
    openDialog: () => set({open: true}),
    closeDialog: () => set({open: false}),
}))