import React from 'react'
import AttendanceTableWrapper from "./_components/attendance-table-wrapper";
import {getCurrentUser} from "@/lib/server/user-authentication";

const AttendancePage = async () => {
    const session = await getCurrentUser()

    return (
        <AttendanceTableWrapper/>
    )
}
export default AttendancePage
