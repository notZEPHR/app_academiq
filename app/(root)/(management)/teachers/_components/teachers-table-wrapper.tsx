"use client"

import React from 'react'
import dynamic from "next/dynamic";
import {Teacher} from "@/types/utils";

type TeacherData = Omit<
    Teacher,
    | "phone"
    | "gender"
    | "dob"
    | "address"
    | "image"
    | "resume"
    | "headOf"
    | "hireDate"
    | "nida"
>;


interface StudentsTableWrapperProps {
    data: TeacherData[]
}

const TeachersTable = dynamic(() => import("./teachers-table"), {ssr: false})

const StudentTableWrapper = ({data}: StudentsTableWrapperProps) => {
    return (
        <div>
            <TeachersTable data={data}/>
        </div>
    )
}
export default StudentTableWrapper
