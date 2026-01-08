import React from "react";
import TeachersTableWrapper from "./_components/teachers-table-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {Status} from "@/types/utils";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

const TeachersPage = async () => {
    const session = await requireAuth()

    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    const teacherData = [
        {
            id: "1",
            userId: "001",
            name: "Somoye Ligombela",
            email: "somoyeligombela@gmail.com",
            subject: "Mathematics",
            department: "Science",
            status: "active" as Status,
        },
        {
            id: "2",
            userId: "002",
            name: "Nishai Kitwango",
            email: "nishaikitwango@gmail.com",
            subject: "Book-Keeping",
            department: "Business",
            status: "active" as Status,
        },
        {
            id: "3",
            userId: "003",
            name: "Asha Bundala",
            email: "ashabundala@gmail.com",
            subject: "Commerce",
            department: "Business",
            status: "active" as Status,
        },
        {
            id: "4",
            userId: "004",
            name: "George Kazungu",
            email: "georgekazungu@gmail.com",
            subject: "English",
            department: "Arts",
            status: "suspended" as Status,
        },
        {
            id: "5",
            userId: "005",
            name: "Folimbopele Shaiza",
            email: "folimbopeleshaiza@gmail.com",
            subject: "Geography",
            department: "Business",
            status: "active" as Status,
        },
        {
            id: "6",
            userId: "006",
            name: "Kabuku Mitungi",
            email: "kabukumitungi@gmail.com",
            subject: "Kiswahili",
            department: "Arts",
            status: "suspended" as Status,
        },
        {
            id: "7",
            userId: "007",
            name: "Chanika Chanua",
            email: "chanikachanua@gmail.com",
            subject: "Mathematics",
            department: "Science",
            status: "active" as Status,
        },
        {
            id: "8",
            userId: "008",
            name: "Zombi Hajui",
            email: "zombihajui@gmail.com",
            subject: "Civics",
            department: "Arts",
            status: "expelled" as Status,
        },
    ];

    return (
        <main>
            <TeachersTableWrapper data={teacherData}/>
        </main>
    );
};
export default TeachersPage;
