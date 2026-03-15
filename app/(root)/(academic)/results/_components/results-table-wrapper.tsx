"use client"

import React from 'react'
import dynamic from "next/dynamic";
import {Role} from "@/lib/sidebar-data";

interface ResultTableWrapperProps {
    user_role: Role
}

const ResultsTable = dynamic(() => import("./results-table"))
const ChildrenResultsTable = dynamic(() => import("./children-results-table"))

const ResultsTableWrapper = ({user_role}: ResultTableWrapperProps) => {
    return (
        <div>
            {user_role === "admin" || user_role === "teacher" || user_role === "secretary" ? (
                <ResultsTable/>

            ) : (
                <ChildrenResultsTable/>
            )}
        </div>
    )
}
export default ResultsTableWrapper
