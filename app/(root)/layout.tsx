import React from "react";
import SidebarWrapper from "@/app/(root)/_components/sidebar-wrapper";

export default async function DashboardLayout(props: LayoutProps<"/">) {

    return (
        <SidebarWrapper>
            {props.children}
        </SidebarWrapper>
        // <SidebarProvider>
        //     <AppSidebar/>
        //     <SidebarInset>
        //         <DashboardHeaderWrapper/>
        //         <div className="flex-1 p-6">
        //             {props.children}
        //         </div>
        //     </SidebarInset>
        // </SidebarProvider>
    );
}
