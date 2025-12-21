import {
    accountantQuickActions,
    accountantRecentActivities,
    accountantStats,
    accountantUpcomingEvents,
} from "@/constants/utils";
import StatsCards from "./stats-cards";
import ChartWrapper from "./chart-wrapper";
import InfoCards from "./info-cards";

const AccountantDashboard = () => {
    return (
        <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {accountantStats.map((stat) => {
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
                    data={accountantRecentActivities}
                />
                <InfoCards
                    type="events"
                    heading="Upcoming Events"
                    data={accountantUpcomingEvents}
                />
                <InfoCards type="actions" heading="Quick Actions" data={accountantQuickActions}/>
            </div>
        </>
    );
};

export {AccountantDashboard};
