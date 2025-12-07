'use client'

import React from 'react'
import dynamic from "next/dynamic";
import {chartData} from "@/constants/utils";

const Charts = dynamic(() => import("./charts"), {ssr: false});

interface WrapperProps {
    className?: string;
}

const ChartWrapper = ({className}: WrapperProps) => {
    return (
        <div className={className}>
            <Charts
                type="bar-chart"
                title="Student Enrollment"
                description="Monthly student enrollment trends"
                chartData={chartData}
            />
            <Charts
                type="line-chart"
                title="Revenue Overview"
                description="Monthly revenue trends"
                chartData={chartData}
            />
        </div>
    )
}
export default ChartWrapper
