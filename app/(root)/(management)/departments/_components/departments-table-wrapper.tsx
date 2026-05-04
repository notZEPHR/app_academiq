"use client"

import dynamic from "next/dynamic";
import {useOrgStore} from "@/lib/store/organization-store";
import {DepartmentPageSkeleton} from "@/components/global-skeletons";

const DepartmentsTable = dynamic(() => import("./departments-table"), {ssr: false})

const DepartmentsTableWrapper = () => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)

    if (isOrgLoading) return (
        <DepartmentPageSkeleton/>
    )
    return (
        <div>
            <DepartmentsTable/>
        </div>
    )
}
export default DepartmentsTableWrapper
