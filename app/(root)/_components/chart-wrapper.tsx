'use client'

import React from 'react'
import {Role} from "@/lib/sidebar-data";
import {useRole} from "@/app/(root)/_components/dashboard-component";
import Charts from "@/app/(root)/_components/charts";
import {
    AttendanceData,
    ChildAttendanceData,
    ChildPerformanceData,
    EnrollmentData,
    OutstandingFeesData,
    PerformanceData,
    RevenueData,
    RevenueVsExpensesData
} from "@/types/utils";
import {useDashboardChartData} from "@/hooks/use-dashboard-chart-data";
import {Skeleton} from "@/components/ui/skeleton";

// const Charts = dynamic(() => import("./charts"), {ssr: false});

interface WrapperProps {
    subjectName?: string;
    studentId?: string;
    className?: string;
}

type ChartConfig = {
    type: "bar-chart" | "line-chart";
    title: string;
    description: string;
    data?: any[];
    dataKey: string | string[];
    isPending?: boolean;
};

type ChartInfoProps = {
    role: Role;
    enrollmentChartData?: EnrollmentData[];
    revenueChartData?: RevenueData[];
    attendanceChartData?: AttendanceData[];
    performanceChartData?: PerformanceData[];
    childAttendanceChartData?: ChildAttendanceData[];
    childPerformanceChartData?: ChildPerformanceData[];
    revenueVsExpensesData?: RevenueVsExpensesData[];
    outstandingFeesData?: OutstandingFeesData[];
};

type ChartInfoFlags = {
    enrollmentDataPending: boolean;
    revenueDataPending: boolean;
    attendanceDataPending: boolean;
    performanceDataPending: boolean;
    childAttendancePending: boolean;
    childPerformancePending: boolean;
    revenueExpensesPending: boolean;
    outstandingFeesPending: boolean;
}

const chartInfo = (props: ChartInfoProps & ChartInfoFlags): ChartConfig[] => {

    switch (props.role) {
        case "admin":
            return [
                {
                    type: "bar-chart",
                    title: "Student Enrollment",
                    description: "Monthly student enrollment trends",
                    data: props.enrollmentChartData,
                    dataKey: "students",
                    isPending: props.enrollmentDataPending
                },
                {
                    type: "line-chart",
                    title: "Revenue Overview",
                    description: "Monthly revenue trends",
                    data: props.revenueChartData,
                    dataKey: "revenue",
                    isPending: props.revenueDataPending
                },
            ];
        case "teacher":
            return [
                {
                    type: "line-chart",
                    title: "Attendance Trends",
                    description: "Attendance for your classes",
                    data: props.attendanceChartData,
                    dataKey: "attendance",
                    isPending: props.attendanceDataPending
                },
                {
                    type: "bar-chart",
                    title: "Performance Distribution",
                    description: "Student Grade Distribution",
                    data: props.performanceChartData,
                    dataKey: "students",
                    isPending: props.performanceDataPending
                },
            ];
        case "parent":
            return [
                {
                    type: "line-chart",
                    title: "Attendance",
                    description: "Your child's attendance over time",
                    data: props.childAttendanceChartData,
                    dataKey: "attendance",
                    isPending: props.childAttendancePending
                },
                {
                    type: "bar-chart",
                    title: "Performance Trends",
                    description: "Your child's performance trends",
                    data: props.childPerformanceChartData,
                    dataKey: "score",
                    isPending: props.childPerformancePending
                },
            ];
        case "accountant":
            return [
                {
                    type: "line-chart",
                    title: "Revenue vs Expenses",
                    description: "Monthly financial overview",
                    data: props.revenueVsExpensesData,
                    dataKey: ["revenue", "expenses"],
                    isPending: props.revenueExpensesPending
                },
                {
                    type: "bar-chart",
                    title: "Outstanding Fees",
                    description: "Unpaid fees by class",
                    data: props.outstandingFeesData,
                    dataKey: "amount",
                    isPending: props.outstandingFeesPending
                },
            ];
        case "secretary":
            return [
                {
                    type: "bar-chart",
                    title: "New Enrollments",
                    description: "Student enrollment per month",
                    data: props.enrollmentChartData,
                    dataKey: "students",
                    isPending: props.enrollmentDataPending
                },
            ];
        default:
            return [];
    }
};

const ChartWrapper = ({subjectName, studentId, className}: WrapperProps) => {

    const userRole = useRole();

    const {
        enrollmentChartData,
        revenueChartData,
        attendanceChartData,
        performanceChartData,
        childAttendanceChartData,
        childPerformanceChartData,
        revenueVsExpensesData,
        outstandingFeesData,
        enrollmentDataPending,
        revenueDataPending,
        attendanceDataPending,
        performanceDataPending,
        childAttendancePending,
        childPerformancePending,
        revenueExpensesPending,
        outstandingFeesPending,
    } = useDashboardChartData(userRole, subjectName, studentId)

    const charts = userRole ? chartInfo({
        role: userRole,
        enrollmentChartData,
        revenueChartData,
        attendanceChartData,
        performanceChartData,
        childAttendanceChartData,
        childPerformanceChartData,
        revenueVsExpensesData,
        outstandingFeesData,
        enrollmentDataPending,
        revenueDataPending,
        attendanceDataPending,
        performanceDataPending,
        childAttendancePending,
        childPerformancePending,
        revenueExpensesPending,
        outstandingFeesPending,
    }) : [];

    return (
        <div className="grid gap-4 md:grid-cols-2">
            {charts.map((chart) => (
                chart.isPending ? (
                    <Skeleton key={chart.title} className="h-[425px] w-full rounded-md"/>
                ) : (
                    <Charts
                        key={chart.title}
                        type={chart.type}
                        title={chart.title}
                        description={chart.description}
                        data={chart.data}
                        dataKey={chart.dataKey}
                    />
                )
            ))}
        </div>
    )
}
export default ChartWrapper
