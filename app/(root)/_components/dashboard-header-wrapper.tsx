"use client"

import React from 'react'
import dynamic from "next/dynamic";

const DashboardHeader = dynamic(
    () => import("@/components/dashboard-header").then(m => m.DashboardHeader),
    {ssr: false}
);

const DashboardHeaderWrapper = () => {
    return (
        <DashboardHeader/>
    )
}
export default DashboardHeaderWrapper
