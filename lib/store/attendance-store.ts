import {create} from "zustand";

type AttendanceStore = {
    attendance: string,
    setAttendance: (value: string) => void
}

export const useAttendanceStore = create<AttendanceStore>((set) => ({
    attendance: "",
    setAttendance: (value) => set({attendance: value})
}))