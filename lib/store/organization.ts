import {create} from "zustand";

interface OrgStore {
    isLoading: boolean;
    setLoading: (loading: boolean) => void;
}

export const useOrgStore = create<OrgStore>((set) => ({
    isLoading: false,
    setLoading: (loading) => set({isLoading: loading})
}))