"use client"

import React from 'react'
import dynamic from "next/dynamic";

const DepartmentsTable = dynamic(() => import("./departments-table"), {ssr: false})

const DepartmentsTableWrapper = () => {
    return (
        <div>
            <DepartmentsTable/>
        </div>
    )
}
export default DepartmentsTableWrapper
