'use client'

import InfoCards from "./info-cards";
import {
    accountantQuickActions,
    adminQuickActions,
    parentQuickActions,
    secretaryQuickActions,
    teacherQuickActions
} from "@/constants/utils";
import {useQuery} from "@tanstack/react-query";
import {getActiveUserRole, getUpcomingEvents, getUserRecentActivities} from "@/lib/actions/db-queries";
import {Skeleton} from "@/components/ui/skeleton";
import {useAuthStore} from "@/lib/store/auth-store";
import {formatEventDate, formatEventTime, isRole} from "@/lib/utils";
import {Role} from "@/lib/sidebar-data";

const InfoCardWrapper = ({id}: { id: string }) => {

    const userId = useAuthStore((state) => state.user)?.id

    const {data: role} = useQuery({
        queryKey: ["user_role", userId],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!userId,
    })
    const user_role: Role = isRole(role) ? role : "user"

    const {data: recentActivities, isPending: loadingRecentActivities} = useQuery({
        queryKey: ['recent-activities'],
        queryFn: getUserRecentActivities,
    })

    const {data: upcomingEvents, isPending: loadingUpcomingEvents} = useQuery({
        queryKey: ['upcoming-events'],
        queryFn: getUpcomingEvents,
        staleTime: 24 * 60 * 60 * 1000
    })

    const events = upcomingEvents?.map(event => {
        const dateLabel = formatEventDate(event.description);
        const timeLabel = formatEventTime(event.time);

        return {
            id: event.id,
            title: event.title,
            description: timeLabel
                ? `${dateLabel}, ${timeLabel}`
                : dateLabel,
        };
    })

    return (
        <div id={id} className="grid gap-4 md:grid-cols-3">
            {loadingRecentActivities ? (
                <Skeleton className="h-full min-h-[180px] w-full rounded-md"/>
            ) : (
                <InfoCards
                    type="activities"
                    heading="Recent Activities"
                    data={recentActivities}
                />
            )}
            {loadingUpcomingEvents ? (
                <Skeleton className="h-[300px] w-full rounded-md"/>
            ) : (
                <InfoCards
                    type="events"
                    heading="Upcoming Events"
                    data={events}
                />
            )}
            {user_role === "admin" && (<InfoCards type="actions" heading="Quick Actions" data={adminQuickActions}/>)}
            {user_role === "teacher" && (
                <InfoCards type="actions" heading="Quick Actions" data={teacherQuickActions}/>)}
            {user_role === "parent" && (<InfoCards type="actions" heading="Quick Actions" data={parentQuickActions}/>)}
            {user_role === "accountant" && (
                <InfoCards type="actions" heading="Quick Actions" data={accountantQuickActions}/>)}
            {user_role === "secretary" && (
                <InfoCards type="actions" heading="Quick Actions" data={secretaryQuickActions}/>)}
        </div>
    )
}
export default InfoCardWrapper
