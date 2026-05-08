import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {subject} from "@/drizzle/schema/subject-schema";
import {classSubject} from "@/drizzle/schema/class-subject-schema";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

type UpdatedSubject = Partial<typeof subject.$inferInsert>;
type NewClassSubject = typeof classSubject.$inferInsert;
type NewTeacherSubject = typeof teacherSubject.$inferInsert;

export const PATCH = async (req: Request) => {
    const {userId, organizationId} = await apiAuthentication();

    const body = await req.json()
    const {data} = body
    const {id, name, departmentId} = data
    const classes = data.classes as string[]
    const teachers = data.teachers as string[]

    if (!id || !name || !departmentId) {
        return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {

            //Check if subject exists and is owned by the user organization
            const existing = await tx.query.subject.findFirst({
                where: and(
                    eq(subject.id, id),
                    eq(subject.organizationId, organizationId)
                ),
                columns: {id: true}
            })

            if (!existing) {
                throw new Error("Subject not found or unauthorized")
            }

            // Update subject name and department
            const updatedSubject: UpdatedSubject = {
                name,
                departmentId,
                updatedAt: new Date()
            }
            await tx.update(subject)
                .set(updatedSubject)
                .where(and(
                    eq(subject.id, id),
                    eq(subject.organizationId, organizationId)
                ));

            // Update classes
            if (Array.isArray(classes)) {
                // Delete existing relationships
                await tx.delete(classSubject).where(eq(classSubject.subjectId, id));

                // Insert new relationships
                if (classes.length > 0) {
                    const newClassSubjects: NewClassSubject[] = classes.map((classId: string) => ({
                        subjectId: id,
                        classId
                    }))
                    await tx
                        .insert(classSubject)
                        .values(newClassSubjects)
                }
            }

            // Update teachers
            if (Array.isArray(teachers)) {
                // Delete existing relationships
                await tx.delete(teacherSubject).where(eq(teacherSubject.subjectId, id));

                // Insert new relationships
                if (teachers.length > 0) {
                    const newTeacherSubjects: NewTeacherSubject[] = teachers.map((teacherId: string) => ({
                        subjectId: id,
                        teacherId
                    }))
                    await tx
                        .insert(teacherSubject)
                        .values(newTeacherSubjects);
                }
            }

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Updated details for ${name} subject`,
                    type: "subject.updated"
                })
        });

        return NextResponse.json({success: true, message: "Subject updated successfully"});
    } catch (error: any) {
        console.error("Error updating subject:", error);
        return NextResponse.json({success: false, error: error.message || "Failed to update subject"}, {status: 500});
    }
}
