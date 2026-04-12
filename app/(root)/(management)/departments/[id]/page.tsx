import DepartmentPageClient from "./_components/department-page-client";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

const Page = async (props: PageProps<"/departments/[id]">) => {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

    const params = await props.params

    return <DepartmentPageClient id={params.id}/>
}
export default Page
