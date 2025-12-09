"use client"

import React from 'react'
import dynamic from "next/dynamic";

const AttendanceTable = dynamic(() => import("./attendance-table"))

const AttendanceTableWrapper = () => {
    return (
        <div>
            <AttendanceTable/>
        </div>
    )
}
export default AttendanceTableWrapper
