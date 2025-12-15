"use client";

import * as React from "react";
import {useEffect, useMemo} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useTheme} from "next-themes";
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
import {getSidebarData} from "@/lib/sidebar-data";
import {Route} from "next";
import {useAuthStore} from "@/lib/store/auth-store";
import {User} from "@/types/utils";
import {useAnnouncementStore} from "@/lib/store/announcement-store";
import {useMessageStore} from "@/lib/store/message-store";


export function AppSidebar() {
    const pathname = usePathname();
    const {theme} = useTheme();
    const {isMobile, setOpenMobile} = useSidebar();

    const defaultUser: User = {
        id: "1",
        name: "Admin",
        email: "admin@example.com",
        role: "admin",
    };
    const announcements = useAnnouncementStore((state) => state.announcements)
    const messages = useMessageStore((state) => state.messages)

    const unreadCount = useMemo(() => {
        return messages.filter(msg => msg.unread).length;
    }, [messages])

    const unseenCount = useMemo(() => {
        return announcements.filter(ann => ann.unread).length
    }, [announcements])


    const {role} = defaultUser
    const data = getSidebarData(role, unseenCount, unreadCount);

    const setRole = useAuthStore((state) => state.setRole);
    useEffect(() => {
        setRole(role)
    }, [role, setRole]);

    return (
        <Sidebar>
            <SidebarHeader>
                <SidebarBranding schoolName="Greenwood International School"/>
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
