import ScheduleWrapper from "@/app/(root)/timetable/_components/schedule-wrapper";
import {getCurrentUser} from "@/lib/server/user-authentication";

export default async function TimetablePage() {
    const session = await getCurrentUser()

    return (
        <ScheduleWrapper/>
    );
}
