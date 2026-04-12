import {TeacherPageClient} from "./_components/teacher-page-client";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

export default async function Page(props: PageProps<"/teachers/[id]">) {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

    const params = await props.params;

    return <TeacherPageClient
        id={params.id}
    />;
}
