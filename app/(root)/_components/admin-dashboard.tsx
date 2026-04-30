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
                <StatsCardWrapper id={"stats-cards"}/>
            </div>

            <div>
                <ChartWrapper id={"charts"}/>
            </div>

            <div>
                <InfoCardWrapper id={"info-cards"}/>
            </div>
        </>
    );
};

export {AdminDashboard};

