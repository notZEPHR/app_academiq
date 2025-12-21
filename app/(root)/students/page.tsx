import StudentsTableWrapper from "@/app/(root)/students/_components/students-table-wrapper";
import {getCurrentUser} from "@/lib/server/user-authentication";

export default async function StudentsPage() {
    const session = await getCurrentUser()

    return (
        <main>
            <StudentsTableWrapper/>
        </main>
    );
}
