import {create} from "zustand";

type TourStore = {
    isActive: boolean
    setTour: (c: boolean) => void
}

export const useTourStore = create<TourStore>((set) => ({
    isActive: false,
    setTour: (value: boolean) => set({isActive: value})
}))