import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {department} from "@/drizzle/schema/department-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {departmentHead} from "@/drizzle/schema/department-head-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

export const PATCH = async (req: Request) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const userId = session.session.userId;

    const body = await req.json()

    try {
        const {id, data} = body
        const {name, head} = data

        if (!id || !name || !head) {
            return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
        }

        await db.transaction(async (tx) => {

            //Check if department exists and is owned by the user organization
            const existing = await tx.query.department.findFirst({
                where: and(
                    eq(department.id, id),
                    eq(department.organizationId, organizationId)
                ),
                columns: {id: true}
            })

            if (!existing) {
                throw new Error("Department not found or unauthorized")
            }

            // Update department name
            await tx.update(department)
                .set({
                    organizationId,
                    name,
                    updatedAt: new Date()
                })
                .where(and(
                    eq(department.id, id),
                    eq(department.organizationId, organizationId)
                ));

            await tx
                .update(teacher)
                .set({isDeptHead: true})
                .where(
                    and(
                        eq(teacher.organizationId, organizationId),
                        eq(teacher.id, head)
                    )
                )

            const existingHead = await tx
                .select({id: departmentHead.teacherId})
                .from(departmentHead)
                .where(eq(departmentHead.departmentId, id))

            const headId = existingHead[0]?.id;
            if (!headId) {
                await tx.insert(departmentHead).values({
                    departmentId: id,
                    teacherId: head
                })
            } else {
                await tx.update(departmentHead)
                    .set({teacherId: head})
            }

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Updated details for ${name} department`,
                    type: "department.updated"
                })
        });

        return NextResponse.json({success: true, message: "Department updated successfully"});
    } catch (error: any) {
        console.error("Error updating department:", error);
        return NextResponse.json({
            success: false,
            error: error.message || "Failed to update department"
        }, {status: 500});
    }
}
