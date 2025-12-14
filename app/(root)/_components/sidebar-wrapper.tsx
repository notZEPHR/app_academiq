"use client"

import React from 'react'
import {SidebarInset, SidebarProvider} from "@/components/ui/sidebar";
import {AppSidebar} from "@/components/app-sidebar";
import {DashboardHeader} from "@/components/dashboard-header";
import {useAuthStore} from "@/lib/store/auth-store";
import AnnouncementInit from "@/app/(root)/_components/announcement-init";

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
                <AnnouncementInit>
                    {children}
                </AnnouncementInit>
            </SidebarInset>
        </SidebarProvider>
    )
}
export default SidebarWrapper
