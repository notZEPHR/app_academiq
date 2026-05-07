"use client";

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
import {Building, LogOut, Settings} from "lucide-react";
import {usePathname, useRouter} from "next/navigation";
import {toast} from "sonner";
import {AnimatedThemeToggler} from "./ui/animated-theme-toggler";
import {Badge} from "@/components/ui/badge";
import NotificationDialog from "@/components/notification-dialog";
import {authClient} from "@/lib/auth/auth-client";
import {useAuthStore} from "@/lib/store/auth-store";
import {Role} from "@/lib/sidebar-data";
import {useOrgStore} from "@/lib/store/organization-store";
import {getFirstAndLastName, isRole} from "@/lib/utils";
import {User} from "@/types/utils";
import {useQuery} from "@tanstack/react-query";
import {getActiveUserRole} from "@/lib/actions/db-queries";
import StartTourButton from "@/components/start-tour-button";
import {useTourStore} from "@/lib/store/tour-store";
import {useOrganization} from "@/components/providers/organization-provider";


export function DashboardHeader() {
    const {activeOrganization} = useOrganization()
    const [open, setOpen] = useState(false);
    const {data} = authClient.useSession();
    const user = data?.user
    const pathname = usePathname();

    const orgId = activeOrganization?.id
    const {data: role} = useQuery({
        queryKey: ["user_role", orgId, data?.user?.id],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!data && !!orgId,
    })
    const user_role: Role = isRole(role) ? role : "user"

    const name = getFirstAndLastName(user?.name);

    const setUser = useAuthStore((state) => state.setUser);
    const orgCount = useOrgStore((state) => state.organizationsCount);
    const setActiveOrg = useOrgStore((state) => state.setActiveOrganization)
    const isActive = useTourStore((state) => state.isActive)

    useEffect(() => {
        setUser(user as User)
    }, [user, setUser]);

    useEffect(() => {
        if (!data) {
            setActiveOrg(null)
        }
    }, [data, setActiveOrg]);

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
                {pathname === "/" && (
                    <StartTourButton id="tour-start"/>
                )}
                <NotificationDialog
                    id="notification-dialog"
                    isOpen={open}
                    setIsOpen={setOpen}
                    disabled={isActive}
                    orgId={orgId}
                />
                <AnimatedThemeToggler
                    id="theme-toggle"
                    className="bg-transparent hover:bg-transparent border cursor-pointer shadow-lg"
                    disabled={isActive}
                />
                <div id="profile-summary" className="relative flex items-center gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                className="relative h-10 w-10 rounded-full cursor-pointer"
                                disabled={isActive}
                            >
                                <Avatar className="h-10 w-10">
                                    <AvatarImage src={user?.image || undefined} alt={name}/>
                                    <AvatarFallback className="text-xl font-semibold">
                                        {user?.name
                                            ?.split(" ")
                                            .slice(0, 2)
                                            .map(n => n[0])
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
                                    <Settings className="mr-2 h-4 w-4"/>
                                    <span>Settings</span>
                                </div>
                                <Badge variant="outline" className="h-6 w-fit">
                                    {user_role}
                                </Badge>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className="flex justify-between font-normal cursor-pointer"
                                onClick={() => router.push("/settings?tab=organizations")}
                            >
                                <div className="inline-flex gap-2">
                                    <Building className="mr-2 h-4 w-4"/>
                                    <span>Organizations</span>
                                </div>
                                {orgCount !== 0 && (
                                    <Badge variant="outline"
                                           className="h-6 w-fit bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 pointer-events-none">
                                        {orgCount}
                                    </Badge>
                                )}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator/>
                            <DropdownMenuItem className="cursor-pointer" onClick={handleLogout}>
                                <LogOut className="mr-2 h-4 w-4"/>
                                <span>Log out</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
    );
}
