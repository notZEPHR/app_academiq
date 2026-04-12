import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import AssignmentCardsWrapper from "./_components/assignment-cards-wrapper";
import AddAssignment from "./_components/add-assignment";

export default async function AssignmentsPage() {
    const {role} = await requireAuth()

    const user_role = role as Role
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
                    <AddAssignment/>
                )}
            </div>
            <AssignmentCardsWrapper user_role={user_role}/>
        </div>
    );
}
