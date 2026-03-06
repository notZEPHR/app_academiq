import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {subject} from "@/drizzle/schema/subject-schema";
import {classSubject} from "@/drizzle/schema/class-subject-schema";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";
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
        const classes = formData.getAll("classes") as string[];
        const teachers = formData.getAll("teachers") as string[];

        if (!name || !departmentId) {
            return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
        }

        await db.transaction(async (tx) => {
            const [newSubject] = await tx.insert(subject)
                .values({
                    name,
                    organizationId,
                    departmentId,
                })
                .returning({id: subject.id})

            const subjectId = newSubject.id;

            // Insert classes
            if (classes.length > 0) {
                await tx.insert(classSubject).values(
                    classes.map((classId) => ({
                        subjectId,
                        classId
                    }))
                );
            }

            // Insert teachers
            if (teachers.length > 0) {
                await tx.insert(teacherSubject).values(
                    teachers.map((teacherId) => ({
                        subjectId,
                        teacherId
                    }))
                );
            }

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Added ${name} subject`,
                    type: "subject.added"
                })
        });

        return NextResponse.json({success: true, message: "Subject created successfully"});
    } catch (error: any) {
        console.error("Error creating subject:", error);
        return NextResponse.json({success: false, error: error.message || "Failed to create subject"}, {status: 500});
    }
}
