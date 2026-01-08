import React from "react";
import {Role} from "@/lib/sidebar-data";
import {getFirstAndLastName, isRole} from "@/lib/utils";
import {requireAuth} from "@/lib/server/user-authentication";
import {SidebarInset, SidebarProvider} from "@/components/ui/sidebar";
import {AppSidebar} from "@/components/app-sidebar";
import {DashboardHeader} from "@/components/dashboard-header";
import {Gender} from "@/types/utils";

export default async function DashboardLayout(props: LayoutProps<"/">) {
    const session = await requireAuth()

    const user = session?.user;
    const name = getFirstAndLastName(user?.name);
    const gender = user?.gender as Gender;
    const user_role: Role = isRole(user?.userRole) ? user?.userRole : "user"

    return (
        <SidebarProvider>
            <AppSidebar user_role={user_role}/>
            <SidebarInset>
                <DashboardHeader
                    user={{
                        id: user.id,
                        organizationId: "",
                        name: name,
                        email: user?.email,
                        phone: user?.phone,
                        avatar: user?.image,
                        gender: gender,
                        user_role: user_role
                    }}
                />
                <div className="flex-1 p-6">
                    {props.children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
