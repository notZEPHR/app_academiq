'use client'

import {Role} from "@/lib/sidebar-data";
import {useUserData} from "@/app/(root)/_components/dashboard-component";
import Charts from "@/app/(root)/_components/charts";
import {
    ApplicationFunnelData,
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
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import React, {useMemo, useState} from "react";
import {getChildAttendanceData, getChildPerformance} from "@/lib/actions/db-queries";
import {useQuery} from "@tanstack/react-query";
import {getMonth} from "@/lib/utils";
import {useOrganization} from "@/components/providers/organization-provider";

// const Charts = dynamic(() => import("./charts"), {ssr: false});

type ChartConfig = {
    type: "bar-chart" | "line-chart" | "stacked-bar-chart" | "stacked-application-bar-chart";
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
    applicationFunnelData?: ApplicationFunnelData[];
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
    applicationDataPending: boolean;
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
                    dataKey: "score",
                    isPending: props.performanceDataPending
                },
            ];
        case "parent":
            return [
                {
                    type: "stacked-bar-chart",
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
                    title: "Student Enrollment",
                    description: "Monthly student enrollment trends",
                    data: props.enrollmentChartData,
                    dataKey: "students",
                    isPending: props.enrollmentDataPending
                },
                {
                    type: "stacked-application-bar-chart",
                    title: "Admission Funnel",
                    description: "Application status breakdown",
                    data: props.applicationFunnelData,
                    dataKey: "count",
                    isPending: props.applicationDataPending
                },
            ];
        default:
            return [];
    }
};

const ChartWrapper = ({id}: { id: string }) => {
    const {activeOrganization} = useOrganization()
    const [childId, setChildId] = useState<string | undefined>()
    const {role} = useUserData();
    const orgId = activeOrganization?.id

    const {
        enrollmentChartData,
        revenueChartData,
        attendanceChartData,
        performanceChartData,
        childrenData,
        revenueVsExpensesData,
        outstandingFeesData,
        applicationFunnelData,
        enrollmentDataPending,
        revenueDataPending,
        attendanceDataPending,
        performanceDataPending,
        childrenDataPending,
        revenueExpensesPending,
        outstandingFeesPending,
        applicationDataPending,
    } = useDashboardChartData(role, orgId)

    const children = useMemo(() => (
        childrenData?.flatMap((child) => (
            child.children.map((child) => ({
                id: child.id,
                name: child.name,
            }))
        ))
    ) || [], [childrenData])

    React.useEffect(() => {
        if (children.length > 0 && !childId) {
            setChildId(children[0]?.id)
        }
    }, [children, childId])

    const {data: attendanceData, isPending: childAttendancePending} = useQuery({
        queryKey: ['child-attendance-data', orgId, childId],
        queryFn: () => getChildAttendanceData({childId}),
        enabled: role === "parent" && !!childId && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const childAttendanceChartData = attendanceData?.map((data) => ({
        name: getMonth(data.name),
        present: Number(data.present),
        absent: Number(data.absent),
        late: Number(data.late),
    })) || []

    const {data: childPerformanceChartData, isPending: childPerformancePending} = useQuery({
        queryKey: ['child-performance-data', orgId, childId],
        queryFn: () => getChildPerformance({childId}),
        enabled: role === "parent" && !!childId && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const charts = role ? chartInfo({
        role,
        enrollmentChartData,
        revenueChartData,
        attendanceChartData,
        performanceChartData,
        childAttendanceChartData,
        childPerformanceChartData,
        revenueVsExpensesData,
        outstandingFeesData,
        applicationFunnelData,
        enrollmentDataPending,
        revenueDataPending,
        attendanceDataPending,
        performanceDataPending,
        childAttendancePending,
        childPerformancePending,
        revenueExpensesPending,
        outstandingFeesPending,
        applicationDataPending,
    }) : [];

    return (
        <div id={id} className="space-y-6">
            {role === "parent" && (
                <div className="flex justify-end">
                    {childrenDataPending ? (
                        <Skeleton className="h-9 w-[180px]"/>
                    ) : (
                        <Select
                            value={childId ?? ""}
                            onValueChange={setChildId}
                        >
                            <SelectTrigger className="w-[180px] cursor-pointer">
                                <SelectValue placeholder="Select Child"/>
                            </SelectTrigger>
                            <SelectContent>
                                {children.length === 0 ? (
                                    <SelectItem value="none" disabled>No child found</SelectItem>
                                ) : (
                                    childrenDataPending ? (
                                        <SelectItem value="loading" className="cursor-pointer">Loading...</SelectItem>
                                    ) : (
                                        children.map((child) => (
                                            <SelectItem key={child.id} value={child.id}
                                                        className="cursor-pointer">{child.name}</SelectItem>
                                        ))
                                    )
                                )}
                            </SelectContent>
                        </Select>
                    )}
                </div>
            )}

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
        </div>
    )
}
export default ChartWrapper
