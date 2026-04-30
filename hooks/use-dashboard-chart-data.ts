import {Role} from "@/lib/sidebar-data";
import {
    getAllChildren,
    getApplicationFunnel,
    getAttendancePerMonth,
    getOutstandingFees,
    getRevenueAndExpense,
    getRevenuePerMonth,
    getStudentMonth,
    getStudentsPerformance
} from "@/lib/actions/db-queries";
import {useQuery} from "@tanstack/react-query";
import {getMonth} from "@/lib/utils";

export const useDashboardChartData = (role: Role | null) => {
    const {data: enrollmentData = [], isPending: enrollmentDataPending} = useQuery({
        queryKey: ['enrollment-chart-data'],
        queryFn: getStudentMonth,
        enabled: role === "admin" || role === "secretary",
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const enrollmentChartData = enrollmentData.map((d) => ({
        name: getMonth(d.name),
        students: d.students
    }))

    const {data: revenueData = [], isPending: revenueDataPending} = useQuery({
        queryKey: ['revenue-chart-data'],
        queryFn: getRevenuePerMonth,
        enabled: role === "admin" || role === "secretary",
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const revenueChartData = revenueData.map((r) => ({
        name: getMonth(r.name),
        revenue: r.revenue
    }))

    const {data: applicationData = [], isPending: applicationDataPending} = useQuery({
        queryKey: ['applications', 'application-funnel-data'],
        queryFn: getApplicationFunnel,
        enabled: role === "admin" || role === "secretary",
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const applicationFunnelData = applicationData?.map((data) => ({
        name: getMonth(data.name),
        accepted: Number(data.accepted),
        pending: Number(data.pending),
        rejected: Number(data.rejected),
    }))

    const {data: attendanceChartData, isPending: attendanceDataPending} = useQuery({
        queryKey: ['attendance-chart-data'],
        queryFn: getAttendancePerMonth,
        enabled: role === "teacher",
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const {
        data: performanceChartData,
        isPending: performanceDataPending
    } = useQuery({
        queryKey: ['performance-chart-data'],
        queryFn: getStudentsPerformance,
        enabled: role === "teacher",
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const {data: childrenData, isLoading: childrenDataPending} = useQuery({
        queryKey: ['children'],
        queryFn: getAllChildren,
        enabled: role === "parent",
        staleTime: Infinity,
    })

    const {data: revenueVsExpenses = [], isPending: revenueExpensesPending} = useQuery({
        queryKey: ['revenue-expenses-data'],
        queryFn: getRevenueAndExpense,
        enabled: role === "accountant",
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const revenueVsExpensesData = revenueVsExpenses.map((rve) => ({
        name: getMonth(rve.name),
        revenue: rve.revenue,
        expenses: rve.expenses,
    }))

    const {data: outstandingFees = [], isPending: outstandingFeesPending} = useQuery({
        queryKey: ['outstanding-fees-data'],
        queryFn: getOutstandingFees,
        enabled: role === "accountant",
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const outstandingFeesData = outstandingFees.map((of) => ({
        name: of.name,
        amount: of.amount,
    }))

    return {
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
        applicationDataPending
    }
}