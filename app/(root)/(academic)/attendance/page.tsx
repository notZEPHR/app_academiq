import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import AttendanceTableWrapper from "./_components/attendance-table-wrapper";

const AttendancePage = async () => {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <div>
            <AttendanceTableWrapper user_role={user_role}/>
        </div>
    )
}
export default AttendancePage
