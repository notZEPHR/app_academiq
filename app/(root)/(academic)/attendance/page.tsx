import React from 'react'
import AttendanceTableWrapper from "./_components/attendance-table-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

const AttendancePage = async () => {
    const session = await requireAuth()

    const user_role = session.user.userRole as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <AttendanceTableWrapper user_role={user_role}/>
    )
}
export default AttendancePage
