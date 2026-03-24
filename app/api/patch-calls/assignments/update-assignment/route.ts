import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {assignment} from "@/drizzle/schema/assignment-schema";
import {classAssignment} from "@/drizzle/schema/class-assignment-schema";
import {editAssignmentSchema} from "@/lib/formSchemas";
import {and, eq, inArray} from "drizzle-orm";

export const PATCH = async (req: Request) => {
    const session = await apiAuthentication();
    if (!session?.user) {
        return NextResponse.json({success: false, error: "User not found"}, {status: 400})
    }

    const userId = session.session.userId;

    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const body = await req.json()

    const {data} = body

    const parsed = editAssignmentSchema.safeParse(data)

    if (!parsed.success) {
        return NextResponse.json({success: false, error: "Invalid assignment time"}, {status: 400})
    }

    const {id, name, classes, deadlineDate, description} = parsed.data

    try {
        await db.transaction(async (tx) => {
            await tx.update(assignment)
                .set({
                    name,
                    description: description ? description : "",
                    deadlineDate: new Date(deadlineDate),
                    status: null
                })
                .where(
                    and(
                        eq(assignment.organizationId, organizationId),
                        eq(assignment.id, id)
                    )
                )

            // Check existing classes
            const existing = await tx.query.classAssignment.findMany({
                where: eq(classAssignment.assignmentId, id)
            })

            const existingClassIds = existing.map(c => c.classId);
            const toInsert = classes.filter(c => !existingClassIds.includes(c));
            const toDelete = existingClassIds.filter(c => !classes.includes(c));

            if (toDelete.length) {
                await tx
                    .delete(classAssignment)
                    .where(
                        and(
                            eq(classAssignment.assignmentId, id),
                            inArray(classAssignment.classId, toDelete)
                        )
                    )
            }

            // Update class-assignment
            for (const classId of toInsert) {
                await tx
                    .insert(classAssignment)
                    .values({
                        assignmentId: id,
                        classId,
                    })
            }

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Updated ${name}`,
                    type: "assignment.updated"
                })
        });

        return NextResponse.json({success: true, message: "Assignment updated successfully"});
    } catch (error: any) {
        console.error("Error updating assignment:", error);
        return NextResponse.json({success: false, error: "Failed to update assignment"}, {status: 500});
    }
}
