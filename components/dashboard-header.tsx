"use client";

import * as React from "react";
import {useEffect, useState} from "react";
import {SidebarTrigger} from "@/components/ui/sidebar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {Button} from "@/components/ui/button";
import {LogOut, Settings, User} from "lucide-react";
import {useRouter} from "next/navigation";
import {toast} from "sonner";
import {AnimatedThemeToggler} from "./ui/animated-theme-toggler";
import {Badge} from "@/components/ui/badge";
import NotificationDialog from "@/components/notification-dialog";
import {authClient} from "@/lib/auth/auth-client";
import {useAuthStore} from "@/lib/store/auth-store";
import {Role} from "@/lib/sidebar-data";
import {Gender} from "@/types/utils";

interface DashboardHeaderProps {
    user?: {
        id: string;
        organizationId: string;
        name: string;
        email: string;
        phone?: string | null;
        gender: Gender;
        avatar?: string | null;
        user_role: Role;
    };
}

export function DashboardHeader({user}: DashboardHeaderProps) {
    const [open, setOpen] = useState(false);
    const setUser = useAuthStore((state) => state.setUser);

    useEffect(() => {
        setUser(user)
    }, [user, setUser]);

    const router = useRouter();

    const handleLogout = async () => {
        await authClient.signOut()
        router.replace("/sign-in")
        toast.success("Logged out successfully");
    };

    return (
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4">
            <SidebarTrigger className="cursor-pointer"/>
            <div className="flex-1"/>
            <div className="flex items-center gap-4">
                <NotificationDialog
                    isOpen={open}
                    setIsOpen={setOpen}
                />
                <AnimatedThemeToggler className="bg-transparent hover:bg-transparent border cursor-pointer"/>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            className="relative h-10 w-10 rounded-full cursor-pointer"
                        >
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={user?.avatar || undefined} alt={user?.name}/>
                                <AvatarFallback>
                                    {user?.name
                                        ?.split(" ")
                                        .map((n) => n[0])
                                        .join("")
                                        .toUpperCase() || "U"}
                                </AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                        <DropdownMenuLabel className="flex justify-between font-normal">
                            <div className="flex flex-col space-y-1">
                                <p className="text-sm font-medium leading-none">
                                    {user?.name || "User"}
                                </p>
                                <p className="text-xs leading-none text-muted-foreground">
                                    {user?.email || "user@school.edu"}
                                </p>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator/>
                        <DropdownMenuItem
                            className="flex justify-between font-normal cursor-pointer"
                            onClick={() => router.push("/settings")}
                        >
                            <div className="inline-flex gap-2">
                                <User className="mr-2 h-4 w-4"/>
                                <span>Profile</span>
                            </div>
                            <Badge variant="outline" className="h-6 w-fit">
                                {user?.user_role}
                            </Badge>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => router.push("/settings")}
                        >
                            <Settings className="mr-2 h-4 w-4"/>
                            <span>Settings</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator/>
                        <DropdownMenuItem className="cursor-pointer" onClick={handleLogout}>
                            <LogOut className="mr-2 h-4 w-4"/>
                            <span>Log out</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
