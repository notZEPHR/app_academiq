import {requireAuth} from "@/lib/server/user-authentication";
import {forbidden} from "next/navigation";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import SubjectsTable from "./_components/subjects-table";
import ChildSubjectsTable from "./_components/child-subjects-table";

export default async function SubjectsPage() {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

    if ((user_role == "accountant" || user_role === "secretary")) forbidden()


    return (
        <main>
            {user_role === "admin" && (<SubjectsTable/>)}
            {user_role === "parent" && (<ChildSubjectsTable/>)}
            {/*{user_role === "teacher" && (<TeacherSubjectsTable/>)}*/}
        </main>
    );
}
