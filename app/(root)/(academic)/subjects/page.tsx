import {requireAuth} from "@/lib/server/user-authentication";
import {forbidden} from "next/navigation";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import SubjectsTable from "./_components/subjects-table";

export default async function SubjectsPage() {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

    if ((user_role == "accountant")) forbidden()

    return (
        <main>
            <SubjectsTable/>
        </main>
    );
}
