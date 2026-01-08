import React from 'react'
import DepartmentPageClient from "./_components/department-page-client";
import {getMockDepartment} from "./_components/mock-data";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

const Page = async (props: PageProps<"/departments/[id]">) => {
    const session = await requireAuth()
    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    const params = await props.params
    const data = getMockDepartment(params.id);

    return (
        <DepartmentPageClient initialData={data}/>
    )
}
export default Page
