import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import ResultsTable from "./_components/results-table";
import ChildrenResultsTable from "./_components/children-results-table";

export default async function ResultsPage() {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <div>
            {user_role === "admin" || user_role === "teacher" || user_role === "secretary" ? (
                <ResultsTable/>
            ) : (
                <ChildrenResultsTable/>
            )}
        </div>
    );
}
