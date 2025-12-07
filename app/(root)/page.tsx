import {quickActions, recentActivities, stats, upcomingEvents} from "@/constants/utils";
import StatsCards from "./_components/stats-cards";
import InfoCards from "./_components/info-cards";
import React from "react";
import ChartWrapper from "./_components/chart-wrapper";


export default function DashboardPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground">
                    Welcome back! Here&apos;s what&apos;s happening at your school.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <StatsCards
                            key={stat.title}
                            stat={stat}
                            Icon={Icon}
                        />
                    );
                })}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <ChartWrapper className="contents"/>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <InfoCards
                    type="activities"
                    heading="Recent Activities"
                    data={recentActivities}
                />
                <InfoCards
                    type="events"
                    heading="Upcoming Events"
                    data={upcomingEvents}
                />
                <InfoCards
                    type="actions"
                    heading="Quick Actions"
                    data={quickActions}
                />
            </div>
        </div>
    );
}
