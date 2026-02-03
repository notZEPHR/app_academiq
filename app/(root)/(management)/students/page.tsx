import StudentsTableWrapper from "./_components/students-table-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {forbidden} from "next/navigation";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

export default async function StudentsPage() {
    const session = await requireAuth()

    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    if ((role !== "admin" && role !== "secretary" && role !== "teacher")) forbidden()

    return (
        <main>
            <StudentsTableWrapper/>
        </main>
    );
}
