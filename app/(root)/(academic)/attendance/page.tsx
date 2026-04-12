import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import AttendanceTable from "./_components/attendance-table";
import ChildAttendanceTable from "./_components/child-attendance-table";

const AttendancePage = async () => {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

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
export default AttendancePage
