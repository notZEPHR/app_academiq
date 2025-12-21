import React from "react";
import DepartmentsTableWrapper from "./_components/departments-table-wrapper";
import {getCurrentUser} from "@/lib/server/user-authentication";

const DepartmentsPage = async () => {
    const session = await getCurrentUser()

    return (
        <main>
            <DepartmentsTableWrapper/>
        </main>
    );
};
export default DepartmentsPage;
