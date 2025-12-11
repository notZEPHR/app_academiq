"use client"

import React from 'react'
import dynamic from "next/dynamic";
import {Result} from "@/types/utils";

interface ResultTableWrapperProps {
    data: Result[]
}

const ResultsTable = dynamic(() => import("./results-table"))

const AttendanceTableWrapper = ({data}: ResultTableWrapperProps) => {
    return (
        <div>
            <ResultsTable data={data}/>
        </div>
    )
}
export default AttendanceTableWrapper
