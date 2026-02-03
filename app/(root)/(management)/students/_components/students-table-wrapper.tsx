"use client"

import React from 'react'
import dynamic from "next/dynamic";

const StudentsTable = dynamic(() => import("./students-table"), {ssr: false})

const StudentsTableWrapper = () => {


    return (
        <div>
            <StudentsTable/>
        </div>
    )
}
export default StudentsTableWrapper
