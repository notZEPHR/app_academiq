import React from "react";
import {getMockTeacher} from "./_components/mock-data";
import {TeacherPageClient} from "./_components/teacher-page-client";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

export default async function Page(props: PageProps<"/teachers/[id]">) {
    const session = await requireAuth()
    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()


    const params = await props.params;
    const data = getMockTeacher(params.id);

    return <TeacherPageClient initialData={data}/>;
}
