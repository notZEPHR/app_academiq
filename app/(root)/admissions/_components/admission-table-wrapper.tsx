"use client"

import React from 'react'
import dynamic from "next/dynamic";


const AdmissionTable = dynamic(() => import("./admission-table"), {ssr: false})

const AdmissionTableWrapper = () => {
    return (
        <div>
            <AdmissionTable/>
        </div>
    )
}
export default AdmissionTableWrapper
