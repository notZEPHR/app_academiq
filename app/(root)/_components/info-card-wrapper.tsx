'use client'

import React from 'react'
import InfoCards from "./info-cards";
import {
    accountantQuickActions,
    adminQuickActions,
    parentQuickActions,
    secretaryQuickActions,
    teacherQuickActions
} from "@/constants/utils";
import {useQuery} from "@tanstack/react-query";
import {getUpcomingEvents, getUserRecentActivities} from "@/lib/actions/db-queries";
import {Skeleton} from "@/components/ui/skeleton";
import {useAuthStore} from "@/lib/store/auth-store";
import {formatEventDate, formatEventTime} from "@/lib/utils";

const InfoCardWrapper = () => {

    const role = useAuthStore((state) => state.user)?.userRole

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
        <div className="grid gap-4 md:grid-cols-3">
            {loadingRecentActivities ? (
                <Skeleton className="h-[300px] w-full rounded-md"/>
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
            {role === "admin" && (<InfoCards type="actions" heading="Quick Actions" data={adminQuickActions}/>)}
            {role === "teacher" && (<InfoCards type="actions" heading="Quick Actions" data={teacherQuickActions}/>)}
            {role === "parent" && (<InfoCards type="actions" heading="Quick Actions" data={parentQuickActions}/>)}
            {role === "accountant" && (
                <InfoCards type="actions" heading="Quick Actions" data={accountantQuickActions}/>)}
            {role === "secretary" && (<InfoCards type="actions" heading="Quick Actions" data={secretaryQuickActions}/>)}
        </div>
    )
}
export default InfoCardWrapper
