"use client"

import dynamic from "next/dynamic";
import {Role} from "@/lib/sidebar-data";
import {useOrgStore} from "@/lib/store/organization-store";
import {ResourcesPageSkeleton} from "@/components/global-skeletons";

const ResourceTable = dynamic(() => import("./resource-table"), {ssr: false})

const ResourceTableWrapper = ({role}: { role: Role }) => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)

    if (isOrgLoading) return (
        <ResourcesPageSkeleton/>
    )

    return (
        <div>
            <ResourceTable role={role}/>
        </div>
    )
}
export default ResourceTableWrapper
