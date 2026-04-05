import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {assignment} from "@/drizzle/schema/assignment-schema";

export const DELETE = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();

    if (!session?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const userId = session.session.userId;

    const {id} = await params;

    if (!id) {
        return NextResponse.json({error: "No assignment ID"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            const [assignmentRes] = await tx
                .delete(assignment)
                .where(
                    and(
                        eq(assignment.organizationId, organizationId),
                        eq(assignment.id, id)
                    )
                )
                .returning({name: assignment.name})

            if (!assignmentRes) {
                throw new Error("Assignment not found")
            }
            const name = assignmentRes.name;

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Removed ${name}`,
                    type: "assignment.removed"
                })
        })

        return NextResponse.json({success: true})
    } catch (error) {
        console.error(error)
        return NextResponse.json({error: "DB update failed"}, {status: 500})
    }
}