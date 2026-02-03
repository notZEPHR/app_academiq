import React from "react";
import {getMockStudent} from "./_components/mock-data";
import {StudentPageClient} from "./_components/student-page-client";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

export default async function Page(props: PageProps<"/students/[id]">) {
    const session = await requireAuth()
    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    // In a real app, fetch data by ID here. Using mock data for now.
    const params = await props.params;
    const data = getMockStudent(params.id);

    return <StudentPageClient
        studentId={params.id}
    />;
}
