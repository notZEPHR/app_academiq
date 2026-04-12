import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import {forbidden} from "next/navigation";
import TeachersTable from "./_components/teachers-table";

const TeachersPage = async () => {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()
    if ((user_role !== "admin" && user_role !== "secretary" && user_role !== "teacher")) forbidden()

    return (
        <main>
            <TeachersTable/>
        </main>
    );
};
export default TeachersPage;
