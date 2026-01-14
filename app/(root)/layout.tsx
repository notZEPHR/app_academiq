import React from "react";
import {SidebarInset, SidebarProvider} from "@/components/ui/sidebar";
import {AppSidebar} from "@/components/app-sidebar";
import {DashboardHeader} from "@/components/dashboard-header";

export default async function DashboardLayout(props: LayoutProps<"/">) {

    // const user = session?.user;
    // const name = getFirstAndLastName(user?.name);
    // const gender = user?.gender as Gender;

    return (
        <SidebarProvider>
            {/*<AppSidebar user_role={user_role}/>*/}
            <AppSidebar/>
            <SidebarInset>
                {/*<DashboardHeader*/}
                {/*    user={{*/}
                {/*        id: user.id,*/}
                {/*        name: name,*/}
                {/*        email: user?.email,*/}
                {/*        phone: user?.phone,*/}
                {/*        avatar: user?.image,*/}
                {/*        gender: gender,*/}
                {/*        user_role: user_role*/}
                {/*    }}*/}
                {/*/>*/}
                <DashboardHeader/>
                <div className="flex-1 p-6">
                    {props.children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
