"use client"

import React from 'react'
import dynamic from "next/dynamic";

const TeachersTable = dynamic(() => import("./teachers-table"), {ssr: false})

const StudentTableWrapper = () => {
    return (
        <div>
            <TeachersTable/>
        </div>
    )
}
export default StudentTableWrapper
