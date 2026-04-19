import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {subject} from "@/drizzle/schema/subject-schema";
import {classSubject} from "@/drizzle/schema/class-subject-schema";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

type NewSubject = typeof subject.$inferInsert;
type NewClassSubject = typeof classSubject.$inferInsert;
type NewTeacherSubject = typeof teacherSubject.$inferInsert;

export const POST = async (req: Request) => {
    const {userId, organizationId} = await apiAuthentication();

    const body = await req.json()

    // const {data} = body
    const {name, departmentId} = body
    const classes = body.classes as string[]
    const teachers = body.teachers as string[]

    if (!name || !departmentId) {
        return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            const newSubject: NewSubject = {
                name,
                organizationId,
                departmentId
            }
            const [newSubjectRes] = await tx.insert(subject)
                .values(newSubject)
                .returning({id: subject.id})

            if (!newSubjectRes) {
                throw new Error("Failed to insert subject")
            }
            const subjectId = newSubjectRes.id;

            // Insert classes
            if (classes.length > 0) {
                const newClassSubject: NewClassSubject[] = classes.map((classId) => ({
                    subjectId,
                    classId,
                }))
                await tx
                    .insert(classSubject)
                    .values(newClassSubject);
            }

            // Insert teachers
            if (teachers.length > 0) {
                const newTeacherSubject: NewTeacherSubject[] = teachers.map((teacherId) => ({
                    subjectId,
                    teacherId
                }))
                await tx
                    .insert(teacherSubject)
                    .values(newTeacherSubject);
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
