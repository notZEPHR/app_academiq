import {Role} from "@/lib/sidebar-data";
import {
    getAllChildren,
    getAttendancePerMonth,
    getOutstandingFees,
    getRevenueAndExpense,
    getRevenuePerMonth,
    getStudentMonth,
    getStudentsPerformance
} from "@/lib/actions/db-queries";
import {useQuery} from "@tanstack/react-query";

export const useDashboardChartData = (role: Role | null, subjectName?: string) => {
    const {data: enrollmentChartData, isPending: enrollmentDataPending} = useQuery({
        queryKey: ['enrollment-chart-data'],
        queryFn: getStudentMonth,
        enabled: role === "admin",
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const {data: revenueChartData, isPending: revenueDataPending} = useQuery({
        queryKey: ['revenue-chart-data'],
        queryFn: getRevenuePerMonth,
        enabled: role === "admin",
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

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
        queryKey: ['performance-chart-data', subjectName],
        queryFn: () => getStudentsPerformance({subjectName}),
        enabled: role === "teacher" && !!subjectName,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const {data: childrenData, isLoading: childrenDataPending} = useQuery({
        queryKey: ['children'],
        queryFn: getAllChildren,
        enabled: role === "parent",
        staleTime: Infinity,
    })

    const {data: revenueVsExpensesData, isPending: revenueExpensesPending} = useQuery({
        queryKey: ['revenue-expenses-data'],
        queryFn: getRevenueAndExpense,
        enabled: role === "accountant",
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const {data: outstandingFeesData, isPending: outstandingFeesPending} = useQuery({
        queryKey: ['outstanding-fees-data'],
        queryFn: getOutstandingFees,
        enabled: role === "accountant",
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    return {
        enrollmentChartData,
        revenueChartData,
        attendanceChartData,
        performanceChartData,
        childrenData,
        revenueVsExpensesData,
        outstandingFeesData,

        enrollmentDataPending,
        revenueDataPending,
        attendanceDataPending,
        performanceDataPending,
        childrenDataPending,
        revenueExpensesPending,
        outstandingFeesPending,
    }
}