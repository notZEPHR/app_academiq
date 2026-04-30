"use client";

import {Check, ChevronsUpDown} from "lucide-react";

import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";
import {SidebarMenu, SidebarMenuButton, SidebarMenuItem,} from "@/components/ui/sidebar";
import Image from "next/image";
import {capitalizeFirstLetter, cn, isRole} from "@/lib/utils";
import {authClient} from "@/lib/auth/auth-client";
import {toast} from "sonner";
import {useOrgStore} from "@/lib/store/organization-store";
import {useAuthStore} from "@/lib/store/auth-store";
import {useQuery} from "@tanstack/react-query";
import {getActiveUserRole} from "@/lib/actions/db-queries";
import {Role} from "@/lib/sidebar-data";
import {useOrganization} from "@/components/providers/organization-provider";
import {SidebarBrandingSkeleton} from "@/components/sidebar-branding";
import {useTourStore} from "@/lib/store/tour-store";

type Organization = {
    id: string;
    name: string;
    slug: string;
    createdAt: Date;
    logo?: string | null | undefined;
    metadata?: any;
}


export function OrganizationSwitcher() {
    const {organizations, activeOrganization, isPending} = useOrganization();
    const setOrgLoading = useOrgStore((state) => state.setLoading);
    const userId = useAuthStore((state) => state.user?.id)
    const organizationsList = organizations ?? []
    const isActive = useTourStore((state) => state.isActive)

    const {data: role} = useQuery({
        queryKey: ["user_role", userId],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!userId,
    })
    const user_role: Role = isRole(role) ? role : "user"

    const derivedActiveOrg =
        activeOrganization?.name ??
        (organizationsList.length ?
                user_role === "admin"
                    ? "Loading organization..."
                    : "Select Organization"
                : "No organizations found."
        )
    const handleOrganizationChange = async (organization: Organization) => {
        setOrgLoading(true);
        await authClient.organization.setActive({
            organizationId: organization.id,
            organizationSlug: organization.slug
        }, {
            onError: (error) => {
                toast.error(error.error.message || "Failed to switch organization");
                setOrgLoading(false)
            },
            onSuccess: () => {
                setOrgLoading(false);
            }
        })
    }

    if (isPending) {
        return <SidebarBrandingSkeleton/>
    }

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground cursor-pointer"
                        >
                            <div className="shrink-0 mt-0.5">
                                <Image
                                    src="/logo-light.svg"
                                    alt={derivedActiveOrg ? `${derivedActiveOrg} logo` : "Organization Logo"}
                                    width={32}
                                    height={32}
                                    priority
                                    className="h-8 w-8 dark:hidden"
                                />
                                <Image
                                    src="/logo-dark.svg"
                                    alt={derivedActiveOrg ? `${derivedActiveOrg} logo` : "Organization Logo"}
                                    width={32}
                                    height={32}
                                    priority
                                    className="hidden h-8 w-8 dark:block"
                                />
                            </div>
                            <div className="flex flex-col gap-0.5 leading-none">
                                <span
                                    className="font-semibold text-base leading-tight text-sidebar-foreground truncate">Academiq</span>
                                <span className={cn(
                                    "text-xs leading-tight truncate transition-colors",
                                    "text-sidebar-foreground/70 dark:text-sidebar-foreground/85"
                                )}>{capitalizeFirstLetter(derivedActiveOrg)}</span>
                            </div>
                            <ChevronsUpDown className="ml-auto"/>
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-[--radix-dropdown-menu-trigger-width]"
                        align="start"
                    >
                        {organizationsList.length ? (
                            organizationsList.map((organization) => (
                                <DropdownMenuItem
                                    disabled={isActive}
                                    key={organization.id}
                                    onSelect={() => handleOrganizationChange(organization)}
                                    className=" cursor-pointer text-wrap"
                                >
                                    {organization.name}{" "}
                                    {organization.id === activeOrganization?.id && <Check className="ml-auto"/>}
                                </DropdownMenuItem>
                            ))
                        ) : (
                            <DropdownMenuItem
                                className="text-center"
                                disabled
                            >
                                No organizations found
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}