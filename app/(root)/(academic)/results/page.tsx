import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import ResultsTableWrapper from "@/app/(root)/(academic)/results/_components/results-table-wrapper";

export default async function ResultsPage() {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <div>
            <ResultsTableWrapper user_role={user_role}/>
        </div>
    );
}
