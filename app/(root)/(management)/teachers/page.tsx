import React from "react";
import TeachersTableWrapper from "./_components/teachers-table-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import {forbidden} from "next/navigation";

const TeachersPage = async () => {
    const session = await requireAuth()

    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()
    if ((role !== "admin" && role !== "secretary" && role !== "teacher")) forbidden()

    return (
        <main>
            <TeachersTableWrapper/>
        </main>
    );
};
export default TeachersPage;
