"use client"

import React from 'react'
import dynamic from "next/dynamic";

const Timetable = dynamic(() => import("./schedule-table"));

const ScheduleWrapper = () => {
    return (
        <div>
            <Timetable/>
        </div>
    )
}
export default ScheduleWrapper
