import React from "react";
import {SidebarInset, SidebarProvider} from "@/components/ui/sidebar";
import {AppSidebar} from "@/components/app-sidebar";
import DashboardHeaderWrapper from "./_components/dashboard-header-wrapper";

export default async function DashboardLayout(props: LayoutProps<"/">) {

    return (
        <SidebarProvider>
            <AppSidebar/>
            <SidebarInset>
                <DashboardHeaderWrapper/>
                <div className="flex-1 p-6">
                    {props.children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
