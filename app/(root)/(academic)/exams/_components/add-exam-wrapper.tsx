"use client"

import dynamic from "next/dynamic";

const AddExam = dynamic(() => import("./add-exam"));

const AddExamWrapper = () => {
    return (
        <div>
            <AddExam/>
        </div>
    )
}
export default AddExamWrapper
