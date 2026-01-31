'use client'

import React from 'react'
import StatsCards from "./stats-cards";
import {useQuery} from "@tanstack/react-query";
import {getClassCount, getStudentCount, getTeacherCount, getTotalRevenue} from "@/lib/actions/db-queries";
import {BookOpen, DollarSign, GraduationCap, Users} from "lucide-react";
import {Skeleton} from "@/components/ui/skeleton";
import {formatCurrency} from "@/lib/utils";

const StatsCardWrapper = () => {
    const {data: studentCount, isPending: studentPending} = useQuery({
        queryKey: ['student-count'],
        queryFn: getStudentCount,
        staleTime: 60 * 1000
    })

    const {data: teacherCount, isPending: teacherPending} = useQuery({
        queryKey: ['teacher-count'],
        queryFn: getTeacherCount,
        staleTime: 60 * 1000
    })

    const {data: totalRevenue, isPending: revenuePending} = useQuery({
        queryKey: ['total-revenue'],
        queryFn: getTotalRevenue,
        staleTime: 60 * 1000
    })

    const revenue = (formatCurrency(totalRevenue ?? 0))

    const {data: classCount, isPending: classPending} = useQuery({
        queryKey: ['class-count'],
        queryFn: getClassCount,
        staleTime: 60 * 1000
    })

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {studentPending ? (<Skeleton className="h-[100px] w-full rounded-md"/>) : (
                <StatsCards title={"Total Students"} value={studentCount} change={"+12%"} Icon={Users}/>)}
            {teacherPending ? (<Skeleton className="h-[100px] w-full rounded-md"/>) : (
                <StatsCards title={"Total Teachers"} value={teacherCount} change={"+5%"} Icon={GraduationCap}/>)}
            {revenuePending ? (<Skeleton className="h-[100px] w-full rounded-md"/>) : (
                <StatsCards title={"Total Revenue"} value={revenue} change={"+18%"} Icon={DollarSign}/>)}
            {classPending ? (<Skeleton className="h-[100px] w-full rounded-md"/>) : (
                <StatsCards title={"Active Classes"} value={classCount} change={"+8%"} Icon={BookOpen}/>)}
        </div>
    )
}
export default StatsCardWrapper
