import {create} from "zustand";
import {persist} from "zustand/middleware";

interface OrgStore {
    organizationsCount: number;
    setOrganizationsCount: (count: number) => void;
    activeOrganization: string | null;
    setActiveOrganization: (org: string | null) => void;
    isLoading: boolean;
    setLoading: (loading: boolean) => void;
}

export const useOrgStore = create(
    persist<OrgStore>(
        (set) => ({
            organizationsCount: 0,
            setOrganizationsCount: (count) => set({organizationsCount: count}),

            activeOrganization: null,
            setActiveOrganization: (org) => set({activeOrganization: org}),

            isLoading: false,
            setLoading: (loading) => set({isLoading: loading})
        }),
        {
            name: "org-store",
        }
    ))