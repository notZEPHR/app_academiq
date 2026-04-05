'use client'

import StatsCards from "./stats-cards";
import {useQuery} from "@tanstack/react-query";
import {getClassCount, getStudentCount, getTeacherCount, getTotalRevenue} from "@/lib/actions/db-queries";
import {BookOpen, DollarSign, GraduationCap, Users} from "lucide-react";
import {Skeleton} from "@/components/ui/skeleton";
import {formatAmount} from "@/lib/utils";
import {useAuthStore} from "@/lib/store/auth-store";

const StatsCardWrapper = () => {
    const role = useAuthStore((state) => state.user)?.userRole

    // ADMIN DATA
    const {data: studentCount, isLoading: loadingStudentPending} = useQuery({
        queryKey: ['student-count'],
        queryFn: getStudentCount,
        staleTime: 60 * 1000,
        enabled: role === "admin"
    })
    const {data: teacherCount, isLoading: loadingTeacherCountPending} = useQuery({
        queryKey: ['teacher-count'],
        queryFn: getTeacherCount,
        staleTime: 60 * 1000,
        enabled: role === "admin"
    })
    const {data: totalRevenue, isLoading: loadingRevenuePending} = useQuery({
        queryKey: ['total-revenue'],
        queryFn: getTotalRevenue,
        staleTime: 60 * 1000,
        enabled: role === "admin" || role === "accountant"
    })
    const {data: classCount, isLoading: loadingClassPending} = useQuery({
        queryKey: ['class-count'],
        queryFn: getClassCount,
        staleTime: 60 * 1000,
        enabled: role === "admin"
    })
    const revenue = (formatAmount(totalRevenue ?? 0))

    // TEACHER DATA
    // const {data: classStudentCount, isLoading: loadingClassStudent} = useQuery({
    //     queryKey: ['students', id, 'class-student-count'],
    //     queryFn: () => getClassStudentCount(id),
    //     staleTime: 60 * 1000,
    //     enabled: role === "teacher"
    // })
    //
    // const {data: teacherSubjects, isPending: loadingTeacherSubjects} = useQuery({
    //     queryKey: ['subjects', id, 'teacher-subjects'],
    //     queryFn: () => getTeacherSubjects(id),
    //     staleTime: Infinity
    // })
    //
    // const {data: teacherClasses, isLoading: loadingTeacherClasses} = useQuery({
    //     queryKey: ['allClasses', id, 'teacher-classes'],
    //     queryFn: () => getTeacherClasses(id),
    //     staleTime: Infinity
    // })
    //
    // const {data: teacherClassCount, isLoading: loadingTeacherClassCount} = useQuery({
    //     queryKey: ['class-count'],
    //     queryFn: getClassCount,
    //     staleTime: 60 * 1000,
    //     enabled: role === "teacher"
    // })

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {loadingStudentPending ? (<Skeleton className="h-[100px] w-full rounded-md"/>) : (
                <StatsCards title={"Total Students"} value={studentCount} change={"+12%"} Icon={Users}/>)}
            {loadingTeacherCountPending ? (<Skeleton className="h-[100px] w-full rounded-md"/>) : (
                <StatsCards title={"Total Teachers"} value={teacherCount} change={"+5%"} Icon={GraduationCap}/>)}
            {loadingRevenuePending ? (<Skeleton className="h-[100px] w-full rounded-md"/>) : (
                <StatsCards title={"Total Revenue (Tshs)"} value={revenue} change={"+18%"} Icon={DollarSign}/>)}
            {loadingClassPending ? (<Skeleton className="h-[100px] w-full rounded-md"/>) : (
                <StatsCards title={"Active Classes"} value={classCount} change={"+8%"} Icon={BookOpen}/>)}
        </div>
    )
}
export default StatsCardWrapper
