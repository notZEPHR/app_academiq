"use client"

import dynamic from "next/dynamic";

const TeachersTable = dynamic(() => import("./teachers-table"), {ssr: false})

const TeachersTableWrapper = () => {
    return (
        <div>
            <TeachersTable/>
        </div>
    )
}
export default TeachersTableWrapper
