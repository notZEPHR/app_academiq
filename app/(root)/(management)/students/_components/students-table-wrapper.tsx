"use client"

import React from 'react'
import dynamic from "next/dynamic";
import {Student} from "@/types/utils";

type StudentData = Omit<
    Student,
    | "organizationId"
    | "address"
    | "dob"
    | "gender"
    | "guardian1"
    | "guardian2"
    | "image"
    | "phone"
    | "enrollmentDate"
>;


interface StudentsTableWrapperProps {
    data: StudentData[]
}

const StudentsTable = dynamic(() => import("./students-table"), {ssr: false})

const StudentsTableWrapper = ({data}: StudentsTableWrapperProps) => {


    return (
        <div>
            <StudentsTable data={data}/>
        </div>
    )
}
export default StudentsTableWrapper
