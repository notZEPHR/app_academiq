"use client"

import React from 'react'
import dynamic from "next/dynamic";


const AdmissionTable = dynamic(() => import("./application-table"), {ssr: false})

const ApplicationTableWrapper = () => {
    return (
        <div>
            <AdmissionTable/>
        </div>
    )
}
export default ApplicationTableWrapper
