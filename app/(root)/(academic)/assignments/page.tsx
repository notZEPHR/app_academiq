import AddAssignmentWrapper from "./_components/add-assignment-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import AssignmentCardsWrapper from "@/app/(root)/(academic)/assignments/_components/assignment-cards-wrapper";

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
            <AssignmentCardsWrapper user_role={user_role}/>
        </div>
    );
}
