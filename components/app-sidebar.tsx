"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {SidebarBranding} from "@/components/sidebar-branding";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    useSidebar,
} from "@/components/ui/sidebar";
import {getSidebarData, Role} from "@/lib/sidebar-data";
import {Route} from "next";
import {useQuery} from "@tanstack/react-query";
import {getUnreadCounts} from "@/lib/actions/db-queries";
import {useTourStore} from "@/lib/store/tour-store";

export function AppSidebar({user_role}: { user_role: Role }) {
    const pathname = usePathname();
    const {isMobile, setOpenMobile} = useSidebar();
    const isTourActive = useTourStore((state) => state.isActive)

    const {data: unreadCounts} = useQuery({
        queryKey: ["unread-counts"],
        queryFn: getUnreadCounts,
        staleTime: 60 * 1000,
    })

    const unreadAnnouncements = unreadCounts?.announcements;
    const unreadMessages = unreadCounts?.messages;

    const data = getSidebarData(user_role, unreadAnnouncements, unreadMessages);

    return (
        <Sidebar id="sidebar">
            <SidebarHeader id="sidebar-header">
                <SidebarBranding/>
                {/*<SearchForm/>*/}
            </SidebarHeader>
            <SidebarContent id="sidebar-content">
                {data.map((group) => (
                    <SidebarGroup key={group.title}>
                        <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {group.items.map((item) => {
                                    const Icon = item.icon;
                                    const isActive =
                                        pathname === item.url ||
                                        pathname?.startsWith(item.url + "/");
                                    const handleItemClick = () => {
                                        // Close the sidebar on mobile after navigating
                                        if (isMobile) setOpenMobile(false);
                                    };

                                    return (
                                        <SidebarMenuItem key={item.title}>
                                            <SidebarMenuButton
                                                asChild
                                                isActive={isActive}
                                                tooltip={item.title}
                                            >
                                                <Link
                                                    href={isTourActive ? "" as Route : item.url as Route}
                                                    onClick={handleItemClick}
                                                    data-tour-sidebar-entry
                                                    data-tour-sidebar-url={item.url}
                                                    data-tour-sidebar-title={item.title}
                                                >
                                                    <Icon className="size-4"/>
                                                    <span>{item.title}</span>
                                                    {item.badge && (
                                                        <span
                                                            className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                                                          {item.badge}
                                                        </span>
                                                    )}
                                                </Link>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>
            <SidebarRail/>
        </Sidebar>
    );
}
