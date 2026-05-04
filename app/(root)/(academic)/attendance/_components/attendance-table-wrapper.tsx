"use client"

import dynamic from "next/dynamic";
import {Role} from "@/lib/sidebar-data";
import {useOrgStore} from "@/lib/store/organization-store";
import {AttendancePageSkeleton} from "@/components/global-skeletons";

interface AttendanceTableWrapperProps {
    user_role?: Role
}

const AttendanceTable = dynamic(() => import("./attendance-table"), {ssr: false})
const ChildAttendanceTable = dynamic(() => import("./child-attendance-table"), {ssr: false})

const AttendanceTableWrapper = ({user_role}: AttendanceTableWrapperProps) => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)

    if (isOrgLoading) return (
        <AttendancePageSkeleton/>
    )
    return (
        <div>
            {user_role === "admin" || user_role === "teacher" ? (
                <AttendanceTable user_role={user_role}/>
            ) : (
                <ChildAttendanceTable/>
            )}
        </div>
    )
}
export default AttendanceTableWrapper
