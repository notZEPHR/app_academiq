"use client"

import React from 'react'
import {SidebarInset, SidebarProvider} from "@/components/ui/sidebar";
import {AppSidebar} from "@/components/app-sidebar";
import {DashboardHeader} from "@/components/dashboard-header";
import {useAuthStore} from "@/lib/store/auth-store";

interface SidebarWrapperProps {
    children: React.ReactNode;
}

const SidebarWrapper = ({children}: SidebarWrapperProps) => {
    // In a real app, get role from auth context/store
    const user = useAuthStore((state) => state.user)
    const role = user?.role; // This would come from your auth system

    return (
        <SidebarProvider>
            <AppSidebar/>
            <SidebarInset>
                <DashboardHeader
                    user={{
                        name: "John Doe",
                        email: "john@school.edu",
                        role: role,
                    }}
                />
                {children}
                {/*<BadgeNumberInit>*/}
                {/*    {children}*/}
                {/*</BadgeNumberInit>*/}
            </SidebarInset>
        </SidebarProvider>
    )
}
export default SidebarWrapper
