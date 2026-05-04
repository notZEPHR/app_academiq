'use client'

import dynamic from "next/dynamic";
import {useOrgStore} from "@/lib/store/organization-store";
import {GradesPageSkeleton} from "@/components/global-skeletons";
import {Role} from "@/lib/sidebar-data";

const GradesTable = dynamic(() => import("./grades-table"), {ssr: false})

const GradesTableWrapper = ({user_role}: { user_role: Role }) => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)

    if (isOrgLoading) return (
        <GradesPageSkeleton/>
    )
    return (
        <div>
            <GradesTable userRole={user_role}/>
        </div>
    )
}
export default GradesTableWrapper
