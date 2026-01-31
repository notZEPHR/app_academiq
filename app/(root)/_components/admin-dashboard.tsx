import dynamic from "next/dynamic";
import {ChartsSkeleton} from "@/components/global-skeletons";
import StatsCardWrapper from "./stats-card-wrapper";
import InfoCardWrapper from "./info-card-wrapper";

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
            <div>
                <StatsCardWrapper/>
            </div>

            <div>
                <ChartWrapper/>
            </div>

            <div>
                <InfoCardWrapper/>
            </div>
        </>
    );
};

export {AdminDashboard};

