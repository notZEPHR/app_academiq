import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import ApplicationTableWrapper from "./_components/application-table-wrapper";


export default async function AdmissionsPage() {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <div className="space-y-6">
            <ApplicationTableWrapper/>
        </div>
    );
}
