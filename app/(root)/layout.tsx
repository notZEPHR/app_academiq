import SidebarWrapper from "./_components/sidebar-wrapper";
import React from "react";

export default function DashboardLayout(props: LayoutProps<"/">) {

    return (
        <SidebarWrapper>
            <main className="flex-1 p-6">{props.children}</main>
        </SidebarWrapper>
    );
}
