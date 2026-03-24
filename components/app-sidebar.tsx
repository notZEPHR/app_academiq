"use client";

import * as React from "react";
import {useMemo} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {SearchForm} from "@/components/search-form";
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
import {useMessageStore} from "@/lib/store/message-store";
import {authClient} from "@/lib/auth/auth-client";
import {isRole} from "@/lib/utils";
import {useQuery} from "@tanstack/react-query";
import {getUnreadCounts} from "@/lib/actions/db-queries";

export function AppSidebar() {
    const pathname = usePathname();
    const {isMobile, setOpenMobile} = useSidebar();
    const role = authClient.useSession().data?.user.userRole;
    const user_role: Role = isRole(role) ? role : "user"

    const messages = useMessageStore((state) => state.messages)

    const unreadMessages = useMemo(() => {
        return messages.filter(msg => msg.unread).length;
    }, [messages])

    const {data: unreadCounts} = useQuery({
        queryKey: ["unread-counts"],
        queryFn: getUnreadCounts,
        staleTime: 60 * 1000,
    })

    const unreadAnnouncements = unreadCounts?.announcements;

    const data = getSidebarData(user_role, unreadAnnouncements, unreadMessages);

    return (
        <Sidebar>
            <SidebarHeader>
                <SidebarBranding/>
                <SearchForm/>
            </SidebarHeader>
            <SidebarContent>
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
                                                <Link href={item.url as Route} onClick={handleItemClick}>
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
