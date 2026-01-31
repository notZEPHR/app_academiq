import dynamic from "next/dynamic";
import {ChartsSkeleton} from "@/components/global-skeletons";
import StatsCardWrapper from "@/app/(root)/_components/stats-card-wrapper";
import InfoCardWrapper from "@/app/(root)/_components/info-card-wrapper";

const ChartWrapper = dynamic(
    () => import("./chart-wrapper"),
    {
        ssr: false,
        loading: () => <ChartsSkeleton/>,
    }
);

const AccountantDashboard = () => {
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

export {AccountantDashboard};
