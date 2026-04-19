import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {classes} from "@/drizzle/schema/class-schema";
import {teacherClass} from "@/drizzle/schema/teacher-class-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

type NewClass = typeof classes.$inferInsert;
type NewTeacherClass = typeof teacherClass.$inferInsert;

export const POST = async (req: Request) => {
    const {userId, organizationId} = await apiAuthentication();

    const body = await req.json()
    const {data} = body
    const {name, departmentId, teacherId} = data

    if (!name || !departmentId || !teacherId) {
        return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            // Insert to classes table
            const newClass: NewClass = {
                organizationId,
                departmentId,
                name,
            }
            const [newClassRes] = await tx.insert(classes)
                .values(newClass)
                .returning({id: classes.id})

            if (!newClassRes) {
                throw new Error("Failed to insert class")
            }

            const classId = newClassRes.id;

            // Insert to teachers-class table
            const newTeacherClass: NewTeacherClass = {
                teacherId,
                classId,
                isClassHead: true
            }
            await tx
                .insert(teacherClass)
                .values(newTeacherClass)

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
