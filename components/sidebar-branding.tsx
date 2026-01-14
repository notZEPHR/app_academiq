"use client";

import * as React from "react";
import {Skeleton} from "@/components/ui/skeleton";
import {OrganizationSwitcher} from "@/components/organization-switcher";
import {useOrgStore} from "@/lib/store/organization-store";

interface SidebarBrandingProps {
    className?: string;
}

export function SidebarBranding({className}: SidebarBrandingProps) {
    const [mounted, setMounted] = React.useState(false);

    const isLoading = useOrgStore((state) => state.isLoading)

    // Ensure we only read theme on the client to avoid hydration issues
    React.useEffect(() => {
        setMounted(true);
    }, []);

    // Until mounted, don't render the logo at all to avoid mismatch
    if (!mounted || isLoading) {
        return <SidebarBrandingSkeleton/>
    }


    return (
        <div>
            <OrganizationSwitcher/>
        </div>
    );
}

export const SidebarBrandingSkeleton = () => {
    return (
        <div className="flex gap-3 m-2">
            <Skeleton className="h-10 w-10 rounded-full bg-muted-foreground/20"/>
            <div className="mt-1 space-y-2">
                <Skeleton className="h-3 w-[100] bg-muted-foreground/20"/>
                <Skeleton className="h-3 w-[150] bg-muted-foreground/20"/>
            </div>
        </div>
    )
}