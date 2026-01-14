"use client"

import React, {useEffect} from 'react'
import {SidebarInset, SidebarProvider} from "@/components/ui/sidebar";
import {AppSidebar} from "@/components/app-sidebar";
import {DashboardHeader} from "@/components/dashboard-header";
import {authClient} from "@/lib/auth/auth-client";
import {Role} from "@/lib/sidebar-data";
import {getFirstAndLastName, isRole} from "@/lib/utils";
import {useRouter} from "next/navigation";
import {Gender} from "@/types/utils";


interface SidebarWrapperProps {
    children: React.ReactNode;
}


const SidebarWrapper = ({children}: SidebarWrapperProps) => {

    const {data, isPending} = authClient.useSession()
    const router = useRouter();

    useEffect(() => {
        if (!isPending && !data) {
            router.push("/sign-in");
        }
    }, [isPending, data, router]);

    if (isPending) return (
        <div>Loading...</div>
    )

    if (!data) return null

    const user = data.user;
    const name = getFirstAndLastName(user.name);
    const gender = user.gender as Gender
    const user_role: Role = isRole(user.userRole) ? user.userRole : "user"

    return (
        <SidebarProvider>
            {/*<AppSidebar user_role={user.userRole as Role}/>*/}
            <AppSidebar/>
            <SidebarInset>
                {/*<DashboardHeader*/}
                {/*    user={{*/}
                {/*        id: user.id,*/}
                {/*        organizationId: "1",*/}
                {/*        name: name,*/}
                {/*        gender: gender,*/}
                {/*        email: user.email,*/}
                {/*        avatar: user.image,*/}
                {/*        user_role: user_role*/}
                {/*    }}*/}
                {/*/>*/}
                <DashboardHeader/>
                {children}
            </SidebarInset>
        </SidebarProvider>
    )
}
export default SidebarWrapper
