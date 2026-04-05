"use client"

import dynamic from "next/dynamic";

const SubjectsTable = dynamic(() => import("./subjects-table"), {ssr: false})

const SubjectsTableWrapper = () => {


    return (
        <div>
            <SubjectsTable/>
        </div>
    )
}
export default SubjectsTableWrapper
