import React from "react";
import DepartmentsTableWrapper from "./_components/departments-table-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

const DepartmentsPage = async () => {
    const session = await requireAuth()

    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    return (
        <main>
            <DepartmentsTableWrapper/>
        </main>
    );
};
export default DepartmentsPage;
