"use client"

import dynamic from "next/dynamic";
import {useOrgStore} from "@/lib/store/organization-store";
import {StudentPageSkeleton} from "@/components/global-skeletons";

const StudentsTable = dynamic(() => import("./students-table"), {ssr: false})

const StudentsTableWrapper = () => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)

    if (isOrgLoading) return (
        <StudentPageSkeleton/>
    )
    return (
        <div>
            <StudentsTable/>
        </div>
    )
}
export default StudentsTableWrapper
