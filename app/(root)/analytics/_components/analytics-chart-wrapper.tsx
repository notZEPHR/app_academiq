'use client'

import React from 'react'
import dynamic from "next/dynamic";
import {barData, pieData, stackedBarData} from "@/constants/utils";

const AnalyticsCharts = dynamic(() => import("./analytics-charts"), {ssr: false});

interface WrapperProps {
    className?: string;
}

const AnalyticsChartWrapper = ({className}: WrapperProps) => {
    return (
        <div className={className}>
            <AnalyticsCharts
                type="bar-chart"
                title="Student & Teacher Growth"
                description="Monthly enrollment trends"
                barData={barData}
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
        </div>
    )
}
export default AnalyticsChartWrapper
