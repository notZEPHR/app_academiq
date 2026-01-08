'use client'

import React from 'react'
import {Role} from "@/lib/sidebar-data";
import {
    attendanceChartData,
    childAttendanceChartData,
    childPerformanceChartData,
    enrollmentChartData,
    enrollmentFlowData,
    outstandingFeesData,
    performanceChartData,
    revenueChartData,
    revenueVsExpensesData
} from "@/constants/utils";
import {useRole} from "@/app/(root)/_components/dashboard-component";
import Charts from "@/app/(root)/_components/charts";

// const Charts = dynamic(() => import("./charts"), {ssr: false});

interface WrapperProps {
    className?: string;
}

type ChartConfig = {
    type: "bar-chart" | "line-chart";
    title: string;
    description: string;
    data: any[];
    dataKey: string | string[];
};

const chartInfo = (role: Role): ChartConfig[] => {
    switch (role) {
        case "admin":
            return [
                {
                    type: "bar-chart",
                    title: "Student Enrollment",
                    description: "Monthly student enrollment trends",
                    data: enrollmentChartData,
                    dataKey: "students"
                },
                {
                    type: "line-chart",
                    title: "Revenue Overview",
                    description: "Monthly revenue trends",
                    data: revenueChartData,
                    dataKey: "revenue"
                },
            ];

        case "teacher":
            return [
                {
                    type: "line-chart",
                    title: "Attendance Trends",
                    description: "Attendance for your classes",
                    data: attendanceChartData,
                    dataKey: "attendance"
                },
                {
                    type: "bar-chart",
                    title: "Performance Distribution",
                    description: "Student Grade Distribution",
                    data: performanceChartData,
                    dataKey: "students"
                },
            ];

        case "parent":
            return [
                {
                    type: "line-chart",
                    title: "Attendance",
                    description: "Your child's attendance over time",
                    data: childAttendanceChartData,
                    dataKey: "attendance"
                },
                {
                    type: "bar-chart",
                    title: "Performance Trends",
                    description: "Your child's performance trends",
                    data: childPerformanceChartData,
                    dataKey: "score"
                },
            ];

        case "accountant":
            return [
                {
                    type: "line-chart",
                    title: "Revenue vs Expenses",
                    description: "Monthly financial overview",
                    data: revenueVsExpensesData,
                    dataKey: ["revenue", "expenses"]
                },
                {
                    type: "bar-chart",
                    title: "Outstanding Fees",
                    description: "Unpaid fees by class",
                    data: outstandingFeesData,
                    dataKey: "amount"
                },
            ];
        case "secretary":
            return [
                {
                    type: "bar-chart",
                    title: "New Enrollments",
                    description: "Student enrollment per month",
                    data: enrollmentFlowData,
                    dataKey: "students"
                },
            ];
        default:
            return [];
    }
};

const ChartWrapper = ({className}: WrapperProps) => {
    const userRole = useRole();
    const charts = userRole ? chartInfo(userRole) : [];


    return (
        <div className="grid gap-4 md:grid-cols-2">
            {charts.map((chart) => (
                <Charts
                    key={chart.title}
                    type={chart.type}
                    title={chart.title}
                    description={chart.description}
                    data={chart.data}
                    dataKey={chart.dataKey}
                />
            ))}
        </div>
    )
}
export default ChartWrapper
