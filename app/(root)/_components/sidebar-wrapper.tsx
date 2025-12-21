"use client"

import React from 'react'
import {SidebarInset, SidebarProvider} from "@/components/ui/sidebar";
import {AppSidebar} from "@/components/app-sidebar";
import {DashboardHeader} from "@/components/dashboard-header";

interface SidebarWrapperProps {
    children: React.ReactNode;
}

const SidebarWrapper = ({children}: SidebarWrapperProps) => {
    // In a real app, get role using react query
    const role = "admin"; // This would come from your auth system

    return (
        <SidebarProvider>
            <AppSidebar role={role}/>
            <SidebarInset>
                <DashboardHeader
                    user={{
                        name: "John Doe",
                        email: "john@school.edu",
                        role: role,
                    }}
                />
                {children}
            </SidebarInset>
        </SidebarProvider>
    )
}
export default SidebarWrapper
