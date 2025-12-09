import React from 'react'
import DepartmentPageClient from "./_components/department-page-client";
import {getMockDepartment} from "./_components/mock-data";

const Page = async (props: PageProps<"/departments/[id]">) => {
    const params = await props.params
    const data = getMockDepartment(params.id);

    return (
        <DepartmentPageClient initialData={data}/>
    )
}
export default Page
