import {
    secretaryQuickActions,
    secretaryRecentActivities,
    secretaryStats,
    secretaryUpcomingEvents,
} from "@/constants/utils";
import StatsCards from "./stats-cards";
import ChartWrapper from "./chart-wrapper";
import InfoCards from "./info-cards";

const SecretaryDashboard = () => {
    return (
        <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {secretaryStats.map((stat) => {
                    const Icon = stat.icon;
                    return <StatsCards key={stat.title} stat={stat} Icon={Icon}/>;
                })}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <ChartWrapper className="contents"/>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <InfoCards
                    type="activities"
                    heading="Recent Activities"
                    data={secretaryRecentActivities}
                />
                <InfoCards
                    type="events"
                    heading="Upcoming Events"
                    data={secretaryUpcomingEvents}
                />
                <InfoCards type="actions" heading="Quick Actions" data={secretaryQuickActions}/>
            </div>
        </>
    );
};

export {SecretaryDashboard};
