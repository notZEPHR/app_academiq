"use client"

import React, {createContext, useContext, useState} from 'react'
import {Role} from "@/lib/sidebar-data";
import {AdminDashboard} from "./admin-dashboard";
import {TeacherDashboard} from "./teacher-dashboard";
import {ParentDashboard} from "./parent-dashboard";
import {AccountantDashboard} from "./accountant-dashboard";
import {SecretaryDashboard} from "./secretary-dashboard";
import {UserDashboard} from "@/app/(root)/_components/non-user-dashboard";
import {authClient} from "@/lib/auth/auth-client";
import {isRole} from "@/lib/utils";
import {useOrgStore} from "@/lib/store/organization-store";
import {DashboardSkeleton} from "@/components/global-skeletons";

const RoleContext = createContext<Role | null>(null);

export const useRole = () => useContext(RoleContext);

const DASHBOARD_BY_ROLE: Record<Role, React.ComponentType> = {
    admin: AdminDashboard,
    teacher: TeacherDashboard,
    parent: ParentDashboard,
    accountant: AccountantDashboard,
    secretary: SecretaryDashboard,
    user: UserDashboard,
};

const DashboardComponent = () => {
    const [mounted, setMounted] = useState(false)

    React.useEffect(() => {
        setMounted(true)
    }, [])

    const isOrgLoading = useOrgStore((state) => state.isLoading);
    const {data, isPending} = authClient.useSession()

    if (!mounted || isPending || isOrgLoading) return (
        <DashboardSkeleton/>
    )

    if (!data) return (
        <div>No Data found</div>
    )
    const user = data.user;
    const role: Role = isRole(user.userRole) ? user.userRole : "user"

    const DashboardByRole = DASHBOARD_BY_ROLE[role]

    return (
        <RoleContext.Provider value={role}>
            <DashboardByRole/>
        </RoleContext.Provider>
    )
}
export default DashboardComponent

