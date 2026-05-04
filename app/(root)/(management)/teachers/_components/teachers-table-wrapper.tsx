"use client"

import dynamic from "next/dynamic";
import {useOrgStore} from "@/lib/store/organization-store";
import {TeacherPageSkeleton} from "@/components/global-skeletons";

const TeachersTable = dynamic(() => import("./teachers-table"), {ssr: false})

const TeachersTableWrapper = () => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)

    if (isOrgLoading) return (
        <TeacherPageSkeleton/>
    )
    return (
        <div>
            <TeachersTable/>
        </div>
    )
}
export default TeachersTableWrapper
