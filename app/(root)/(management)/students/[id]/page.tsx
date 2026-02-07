import React from "react";
import {StudentPageClient} from "./_components/student-page-client";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

export default async function Page(props: PageProps<"/students/[id]">) {
    const session = await requireAuth()
    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    const params = await props.params;

    return <StudentPageClient
        studentId={params.id}
    />;
}
