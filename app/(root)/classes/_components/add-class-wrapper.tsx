'use client'

import React from 'react'
import dynamic from "next/dynamic";

const AddClass = dynamic(() => import("./add-class"), {ssr: false})

const AddClassWrapper = () => {
    return (
        <div>
            <AddClass/>
        </div>
    )
}
export default AddClassWrapper
