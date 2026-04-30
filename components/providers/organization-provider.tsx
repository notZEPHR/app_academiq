"use client";

import {createContext, useContext} from "react";
import {authClient} from "@/lib/auth/auth-client";

type OrgContextType = {
    organizations: ReturnType<typeof authClient.useListOrganizations>["data"];
    activeOrganization: ReturnType<typeof authClient.useActiveOrganization>["data"];
    isPending: boolean;
};

const OrgContext = createContext<OrgContextType>({
    organizations: null,
    activeOrganization: null,
    isPending: false,
});

export function OrganizationProvider({children}: { children: React.ReactNode }) {
    const {data: organizations} = authClient.useListOrganizations();
    const {data: activeOrganization, isPending} = authClient.useActiveOrganization();

    return (
        <OrgContext.Provider value={{organizations, activeOrganization, isPending}}>
            {children}
        </OrgContext.Provider>
    );
}

export const useOrganization = () => useContext(OrgContext);