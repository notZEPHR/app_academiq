import {Assignment} from "@/types/utils";
import AssignmentCards from "./_components/assignment-cards";
import AddAssignmentWrapper from "./_components/add-assignment-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

const assignmentList: Assignment[] = [
    {
        id: "1",
        name: "Mathematics",
        date: "2024-02-20",
        class: "10A",
    },
    {
        id: "2",
        name: "Science Project",
        date: "2024-02-25",
        class: "10B",
    },
    {
        id: "3",
        name: "English Essay",
        date: "2024-01-30",
        class: "9A",
    },
];

export default async function AssignmentsPage() {
    const session = await requireAuth()

    const user_role = session.user.userRole as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Assignments</h1>
                    <p className="text-muted-foreground">
                        {user_role === "admin" ? (
                            "Create and manage student assignments"
                        ) : (
                            "Follow up on your children's assignments"
                        )}
                    </p>
                </div>
                {(user_role === "admin" || user_role === "teacher") && (
                    <AddAssignmentWrapper/>
                )}
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {assignmentList.map((assignmentItem) => (
                    <AssignmentCards
                        user_role={user_role}
                        key={assignmentItem.id}
                        assignmentItem={assignmentItem}
                    />
                ))}
            </div>
        </div>
    );
}
