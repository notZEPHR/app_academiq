"use client";

import {AppSidebar} from "@/components/app-sidebar";
import {DashboardHeader} from "@/components/dashboard-header";
import {SidebarInset, SidebarProvider} from "@/components/ui/sidebar";

export default function DashboardLayout(props: LayoutProps<"/">) {
    // In a real app, get role from auth context/store
    const role = "admin"; // This would come from your auth system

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
                <main className="flex-1 p-6">{props.children}</main>
            </SidebarInset>
        </SidebarProvider>
    );
}
