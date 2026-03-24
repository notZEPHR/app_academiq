'use client'

import React from 'react'
import dynamic from "next/dynamic";

const AddAssignment = dynamic(() => import("./add-assignment"), {ssr: false});

const AddAssignmentWrapper = () => {
    return (
        <div>
            <AddAssignment/>
        </div>
    )
}
export default AddAssignmentWrapper
