import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {addAssignmentSchema} from "@/lib/formSchemas";
import {assignment} from "@/drizzle/schema/assignment-schema";
import {classAssignment} from "@/drizzle/schema/class-assignment-schema";

type NewAssignment = typeof assignment.$inferInsert;
type NewClassAssignment = typeof classAssignment.$inferInsert;

export const POST = async (req: Request) => {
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

    const parsed = addAssignmentSchema.safeParse(body)

    if (!parsed.success) {
        return NextResponse.json({success: false, error: "Invalid parameters"}, {status: 400})
    }

    const {name, classes, deadlineDate, description} = parsed.data

    try {
        await db.transaction(async (tx) => {
            // Insert into assignments table
            const newAssignment: NewAssignment = {
                name,
                organizationId,
                deadlineDate: new Date(deadlineDate),
                description: description ? description : "",
                createdBy: userId,
            }

            const [assignmentRes] = await tx
                .insert(assignment)
                .values(newAssignment)
                .returning({id: assignment.id})

            if (!assignmentRes) {
                throw new Error("Failed to insert assignment")
            }
            const assignmentId = assignmentRes.id;


            for (const classId of classes) {
                const newClassAssignment: NewClassAssignment = {
                    assignmentId,
                    classId,
                }
                await tx
                    .insert(classAssignment)
                    .values(newClassAssignment)
            }

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Added assignments`,
                    type: "assignments.added"
                })
        });

        return NextResponse.json({success: true, message: "Assignments added successfully"});
    } catch (error: any) {
        console.error("Error adding assignments:", error);
        return NextResponse.json({success: false, error: error.message || "Failed to add assignments"}, {status: 500});
    }
}
