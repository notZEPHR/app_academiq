"use client"

import React from 'react'
import dynamic from "next/dynamic";
import {Role} from "@/lib/sidebar-data";

interface AttendanceTableWrapperProps {
    user_role?: Role
}

const AttendanceTable = dynamic(() => import("./attendance-table"), {ssr: false})
const ChildAttendanceTable = dynamic(() => import("./child-attendance-table"), {ssr: false})

const AttendanceTableWrapper = ({user_role}: AttendanceTableWrapperProps) => {
    return (
        <div>
            {user_role === "admin" || user_role === "teacher" ? (
                <AttendanceTable user_role={user_role}/>
            ) : (
                <ChildAttendanceTable/>
            )}
        </div>
    )
}
export default AttendanceTableWrapper
