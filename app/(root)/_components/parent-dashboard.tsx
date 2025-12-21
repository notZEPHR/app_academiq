import {parentQuickActions, parentRecentActivities, parentStats, parentUpcomingEvents,} from "@/constants/utils";
import StatsCards from "./stats-cards";
import ChartWrapper from "./chart-wrapper";
import InfoCards from "./info-cards";

const ParentDashboard = () => {
    return (
        <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {parentStats.map((stat) => {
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
                    data={parentRecentActivities}
                />
                <InfoCards
                    type="events"
                    heading="Upcoming Events"
                    data={parentUpcomingEvents}
                />
                <InfoCards type="actions" heading="Quick Actions" data={parentQuickActions}/>
            </div>
        </>
    );
};

export {ParentDashboard};
