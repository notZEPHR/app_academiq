import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import DepartmentsTable from "./_components/departments-table";

const DepartmentsPage = async () => {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <main>
            <DepartmentsTable/>
        </main>
    );
};
export default DepartmentsPage;
