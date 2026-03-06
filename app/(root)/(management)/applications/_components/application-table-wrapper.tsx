"use client"

import React from 'react'
import dynamic from "next/dynamic";


const ApplicationTable = dynamic(() => import("./application-table"), {ssr: false})

const ApplicationTableWrapper = () => {
    return (
        <div>
            <ApplicationTable/>
        </div>
    )
}
export default ApplicationTableWrapper
