import React from 'react'
import DepartmentPageClient from "./_components/department-page-client";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

const Page = async (props: PageProps<"/departments/[id]">) => {
    const session = await requireAuth()
    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    const params = await props.params

    return <DepartmentPageClient id={params.id}/>
}
export default Page
