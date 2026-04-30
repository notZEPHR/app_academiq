import dynamic from "next/dynamic";
import {ChartsSkeleton} from "@/components/global-skeletons";
import InfoCardWrapper from "@/app/(root)/_components/info-card-wrapper";
import StatsCardWrapper from "@/app/(root)/_components/stats-card-wrapper";

const ChartWrapper = dynamic(
    () => import("./chart-wrapper"),
    {
        ssr: false,
        loading: () => <ChartsSkeleton/>,
    }
);

const SecretaryDashboard = () => {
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

export {SecretaryDashboard};
