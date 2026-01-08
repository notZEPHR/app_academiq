import {adminQuickActions, adminRecentActivities, adminStats, adminUpcomingEvents,} from "@/constants/utils";
import StatsCards from "./stats-cards";
import InfoCards from "./info-cards";
import dynamic from "next/dynamic";
import {ChartsSkeleton} from "@/components/global-skeletons";

const ChartWrapper = dynamic(
    () => import("./chart-wrapper"),
    {
        ssr: false,
        loading: () => <ChartsSkeleton/>,
    }
);

const AdminDashboard = () => {
    return (
        <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {adminStats.map((stat) => {
                    const Icon = stat.icon;
                    return <StatsCards key={stat.title} stat={stat} Icon={Icon}/>
                })}
            </div>

            <div>
                <ChartWrapper/>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <InfoCards
                    type="activities"
                    heading="Recent Activities"
                    data={adminRecentActivities}
                />
                <InfoCards
                    type="events"
                    heading="Upcoming Events"
                    data={adminUpcomingEvents}
                />
                <InfoCards type="actions" heading="Quick Actions" data={adminQuickActions}/>
            </div>
        </>
    );
};

export {AdminDashboard};

