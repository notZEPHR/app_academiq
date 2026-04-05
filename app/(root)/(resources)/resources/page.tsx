import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import ResourceTable from "@/app/(root)/(resources)/resources/_components/resource-table";

export default async function ResourcesPage() {
    const session = await requireAuth()

    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    return (
        <main>
            {/*<ResourceTableWrapper role={role}/>*/}
            <ResourceTable role={role}/>
        </main>
    );
}
