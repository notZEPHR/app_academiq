import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {classes} from "@/drizzle/schema/class-schema";
import {teacherClass} from "@/drizzle/schema/teacher-class-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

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

    const formData = await req.formData()

    try {
        const name = formData.get("name") as string;
        const departmentId = formData.get("departmentId") as string;
        const teacherId = formData.get("teacherId") as string;

        if (!name || !departmentId || !teacherId) {
            return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
        }

        await db.transaction(async (tx) => {
            // Insert to classes table
            const [newClass] = await tx.insert(classes)
                .values({
                    organizationId,
                    departmentId,
                    name,

                })
                .returning({id: classes.id})

            const classId = newClass.id;

            // Insert to teachers-class table
            await tx
                .insert(teacherClass)
                .values({
                    teacherId,
                    classId,
                    isClassHead: true
                })

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Added class ${name}`,
                    type: "class.added"
                })
        });

        return NextResponse.json({success: true, message: "Class created successfully"});
    } catch (error: any) {
        console.error("Error creating class:", error);
        return NextResponse.json({success: false, error: error.message || "Failed to create class"}, {status: 500});
    }
}
