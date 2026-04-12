'use client'

import dynamic from "next/dynamic";
import {lineData, pieData, stackedBarData} from "@/constants/utils";
import {useQuery} from "@tanstack/react-query";
import {getBarData} from "@/lib/actions/db-queries";

const AnalyticsCharts = dynamic(() => import("./analytics-charts"), {ssr: false});

const AnalyticsChartWrapper = () => {
    const {data: barData = [], isLoading: loadingBarData} = useQuery({
        queryKey: ['student-teacher-growth'],
        queryFn: getBarData,
        staleTime: Infinity,
    })

    return (
        <div className="grid gap-4 md:grid-cols-2">
            <AnalyticsCharts
                type="bar-chart"
                title="Student & Teacher Growth"
                description="Monthly enrollment trends"
                barData={barData}
                loading={loadingBarData}
            />
            <AnalyticsCharts
                type="pie-chart"
                title="Student Status Distribution"
                description="Active vs Inactive students"
                pieData={pieData}
            />
            <AnalyticsCharts
                type="stacked-bar-chart"
                title="Student NECTA Performance"
                description="Yearly comparison"
                stackedBarData={stackedBarData}
            />
            <AnalyticsCharts
                type="line-chart"
                title="School Yearly Performance"
                description="As per National Standards"
                lineData={lineData}
            />
        </div>
    )
}
export default AnalyticsChartWrapper
