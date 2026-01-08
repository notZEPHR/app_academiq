import {requireAuth} from "@/lib/server/user-authentication";
import ScheduleWrapper from "./_components/schedule-wrapper";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

export default async function TimetablePage() {
    const session = await requireAuth()

    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    return (
        <ScheduleWrapper/>
    );
}
