import {requireAuth} from "@/lib/server/user-authentication";
import {forbidden} from "next/navigation";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import StudentsTableWrapper from "@/app/(root)/(management)/students/_components/students-table-wrapper";

export default async function StudentsPage() {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()
    if ((user_role !== "admin" && user_role !== "secretary" && user_role !== "teacher")) forbidden()

    return (
        <main>
            <StudentsTableWrapper/>
        </main>
    );
}
