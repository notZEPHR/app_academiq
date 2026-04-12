import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import ResourceTable from "@/app/(root)/(resources)/resources/_components/resource-table";

export default async function ResourcesPage() {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <main>
            <ResourceTable role={user_role}/>
        </main>
    );
}
