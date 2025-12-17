"use client";

import * as React from "react";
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
import {Bell, LogOut, Settings, User} from "lucide-react";
import {useRouter} from "next/navigation";
import {toast} from "sonner";
import {AnimatedThemeToggler} from "./ui/animated-theme-toggler";
import {Badge} from "@/components/ui/badge";

interface DashboardHeaderProps {
    user?: {
        name?: string;
        email?: string;
        avatar?: string;
        role?: string;
    };
}

export function DashboardHeader({user}: DashboardHeaderProps) {
    const router = useRouter();

    const handleLogout = () => {
        toast.success("Logged out successfully");
        router.push("/sign-in");
    };

    return (
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4">
            <SidebarTrigger className="cursor-pointer"/>
            <div className="flex-1"/>
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" className="relative cursor-pointer">
                    <Bell className="h-5 w-5"/>
                    <span className="absolute top-1 right-1 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
                </Button>
                <AnimatedThemeToggler className="bg-transparent hover:bg-transparent border cursor-pointer"/>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="relative h-10 w-10 rounded-full cursor-pointer">
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={user?.avatar} alt={user?.name}/>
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
                            <Badge variant="outline" className="h-6 w-14">{user?.role}</Badge>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator/>
                        <DropdownMenuItem className="cursor-pointer" onClick={() => router.push("/settings")}>
                            <User className="mr-2 h-4 w-4"/>
                            <span>Profile</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer" onClick={() => router.push("/settings")}>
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
