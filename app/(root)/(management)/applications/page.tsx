import ApplicationTableWrapper from "@/app/(root)/(management)/applications/_components/application-table-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";


export default async function AdmissionsPage() {
    const session = await requireAuth()

    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    return (
        <div className="space-y-6">
            <ApplicationTableWrapper/>
        </div>
    );
}
