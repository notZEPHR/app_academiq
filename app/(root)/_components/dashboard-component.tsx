'use client'

import React, {createContext, useContext, useState} from 'react'
import {Role} from "@/lib/sidebar-data";
import {AdminDashboard} from "./admin-dashboard";
import {TeacherDashboard} from "./teacher-dashboard";
import {ParentDashboard} from "./parent-dashboard";
import {AccountantDashboard} from "./accountant-dashboard";
import {SecretaryDashboard} from "./secretary-dashboard";
import {UserDashboard} from "@/app/(root)/_components/non-user-dashboard";
import {authClient} from "@/lib/auth/auth-client";
import {isHardRefresh, isRole} from "@/lib/utils";
import {useOrgStore} from "@/lib/store/organization-store";
import {DashboardSkeleton} from "@/components/global-skeletons";
import {useQuery} from "@tanstack/react-query";
import {getActiveUserRole} from "@/lib/actions/db-queries";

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
    const [mounted, setMounted] = useState(false);
    const [_showFullPageLoader, setShowFullPageLoader] = useState(false);

    const isOrgLoading = useOrgStore((state) => state.isLoading);
    const {data, isPending} = authClient.useSession()

    const {data: role} = useQuery({
        queryKey: ["user_role", data?.user?.id],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!data,
    })
    const user_role: Role = isRole(role) ? role : "user"

    React.useEffect(() => {
        setMounted(true)
    }, [])

    React.useEffect(() => {
        if (isHardRefresh()) {
            setShowFullPageLoader(true);
        }
    }, []);
    //
    // React.useEffect(() => {
    //     const timer = setTimeout(() => {
    //         setShowFullPageLoader(false)
    //     }, 2000)
    //
    //     return () => clearTimeout(timer)
    // }, []);


    // if (showFullPageLoader) {
    //     return (
    //         <div className="flex justify-center items-center">
    //             <AcademiqLoader/>
    //         </div>
    //     )
    // }

    if (!mounted || isPending || isOrgLoading) return (
        <DashboardSkeleton/>
    )

    if (!data) return (
        <div>No Data found. Please refresh your browser or try again later</div>
    )

    const DashboardByRole = DASHBOARD_BY_ROLE[user_role]

    return (
        <RoleContext.Provider value={user_role}>
            <DashboardByRole/>
        </RoleContext.Provider>
    )
}
export default DashboardComponent

