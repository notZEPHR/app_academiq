import StudentsTableWrapper from "./_components/students-table-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {Status} from "@/types/utils";
import {forbidden} from "next/navigation";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

export default async function StudentsPage() {
    const session = await requireAuth()

    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()


    if ((role !== "admin" && role !== "secretary" && role !== "teacher")) forbidden()

    // Fetch once from the database
    const studentData =
        [
            {
                id: "1",
                name: "Somoye Ligombela",
                admissionNumber: "S10/001",
                class: "7A",
                classTeacher: "Mrs.Sarah Johnson",
                status: "active" as Status,
            },
            {
                id: "2",
                name: "Nishai Kitwango",
                admissionNumber: "S10/002",
                class: "7A",
                classTeacher: "Mrs.Sarah Johnson",
                status: "active" as Status,
            },
            {
                id: "3",
                name: "Asha Bundala",
                admissionNumber: "S10/003",
                class: "7A",
                classTeacher: "Mrs.Sarah Johnson",
                status: "active" as Status,
            },
            {
                id: "4",
                name: "George Kazungu",
                admissionNumber: "S10/004",
                class: "6C",
                classTeacher: "Mr.Benedict Sanga",
                status: "suspended" as Status,
            },
            {
                id: "5",
                name: "Folimbopele Shaiza",
                admissionNumber: "S10/005",
                class: "5B",
                classTeacher: "Mr.Aloyce Luchiga",
                status: "active" as Status,
            },
            {
                id: "6",
                name: "Kabuku Mitungi",
                admissionNumber: "S10/006",
                class: "7C",
                classTeacher: "Mrs.Jane Doe",
                status: "suspended" as Status,
            },
            {
                id: "7",
                name: "Chanika Chanua",
                admissionNumber: "S10/007",
                class: "5A",
                classTeacher: "Mr.Kajuna Mbosso",
                status: "active" as Status,
            },
            {
                id: "8",
                name: "Zombi Hajui",
                admissionNumber: "S10/008",
                class: "7D",
                classTeacher: "Mrs.Catherine Mbugani",
                status: "expelled" as Status,
            },
        ];

    return (
        <main>
            <StudentsTableWrapper data={studentData}/>
        </main>
    );
}
