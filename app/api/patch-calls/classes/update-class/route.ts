import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {classes} from "@/drizzle/schema/class-schema";
import {teacherClass} from "@/drizzle/schema/teacher-class-schema";
import {and, eq} from "drizzle-orm";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

export const PATCH = async (req: Request) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const userId = session.session.userId;

    const formData = await req.formData()

    try {
        const classId = formData.get("id") as string;
        const name = formData.get("name") as string;
        const departmentId = formData.get("departmentId") as string;
        const teacherId = formData.get("teacherId") as string;

        if (!name || !departmentId || !teacherId) {
            return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
        }

        await db.transaction(async (tx) => {
            // Update classes table
            await tx
                .update(classes)
                .set({
                    name,
                    departmentId,
                })
                .where(
                    and(
                        eq(classes.organizationId, organizationId),
                        eq(classes.id, classId)
                    )
                )

            // Update teachers-class table
            const existing = await tx
                .select()
                .from(teacherClass)
                .where(
                    and(
                        eq(teacherClass.classId, classId),
                        eq(teacherClass.isClassHead, true)
                    )
                )

            if (existing.length > 0) {
                await tx
                    .update(teacherClass)
                    .set({teacherId})
                    .where(eq(teacherClass.classId, classId))
            } else {
                await tx
                    .insert(teacherClass)
                    .values({
                        teacherId,
                        classId,
                        isClassHead: true
                    })
            }

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Updated details for class ${name}`,
                    type: "class.updated"
                })
        });

        return NextResponse.json({success: true, message: "Class details updated."});
    } catch (error: any) {
        console.error("Error updating class details:", error);
        return NextResponse.json({
            success: false,
            error: error.message || "Failed to update class details"
        }, {status: 500});
    }
}
