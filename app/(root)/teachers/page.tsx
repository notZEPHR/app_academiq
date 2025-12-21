import React from "react";
import TeachersTableWrapper from "@/app/(root)/teachers/_components/teachers-table-wrapper";
import {getCurrentUser} from "@/lib/server/user-authentication";

const TeachersPage = async () => {
    const session = await getCurrentUser()

    return (
        <main>
            <TeachersTableWrapper/>
        </main>
    );
};
export default TeachersPage;
