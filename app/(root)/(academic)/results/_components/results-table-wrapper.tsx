"use client"

import React from 'react'
import dynamic from "next/dynamic";
import {Role} from "@/lib/sidebar-data";
import {ClassResults, Result} from "@/types/utils";

interface ResultTableWrapperProps {
    data: ClassResults[]
    childData: Result[]
    user_role: Role
}

const ResultsTable = dynamic(() => import("./results-table"))
const ChildrenResultsTable = dynamic(() => import("./children-results-table"))

const AttendanceTableWrapper = ({data, childData, user_role}: ResultTableWrapperProps) => {
    return (
        <div>
            {user_role === "admin" || user_role === "teacher" || user_role === "secretary" ? (
                <ResultsTable data={data}/>

            ) : (
                <ChildrenResultsTable data={childData}/>
            )}
        </div>
    )
}
export default AttendanceTableWrapper
