import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {exam} from "@/drizzle/schema/exam-schema";
import {classExam} from "@/drizzle/schema/class-exam-schema";
import {editExamSchema} from "@/lib/formSchemas";
import {and, eq, gt, inArray, lt} from "drizzle-orm";

type UpdatedExam = Partial<typeof exam.$inferInsert>;

export const PATCH = async (req: Request) => {
    const {userId, organizationId} = await apiAuthentication();

    const body = await req.json()

    const {data} = body

    const parsed = editExamSchema.safeParse(data)

    if (!parsed.success) {
        return NextResponse.json({success: false, error: "Invalid exam time"}, {status: 400})
    }

    const {id, name, date, classes, startTime, endTime, description} = parsed.data

    const normalizeTime = (time: string) => {
        return time.length === 5 ? `${time}:00` : time;
    }

    if (!id || !name || !date || !startTime || !endTime || !classes.length) {
        return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            const updatedExam: UpdatedExam = {
                name,
                description: description ? description : "",
                status: null
            }
            await tx.update(exam)
                .set(updatedExam)
                .where(
                    and(
                        eq(exam.organizationId, organizationId),
                        eq(exam.id, id)
                    )
                )

            // Check existing classes
            const existing = await tx.query.classExam.findMany({
                where: eq(classExam.examId, id)
            })

            const existingClassIds = existing.map(c => c.classId);
            const toInsert = classes.filter(c => !existingClassIds.includes(c));
            const toDelete = existingClassIds.filter(c => !classes.includes(c));
            const toUpdate = classes.filter(c => existingClassIds.includes(c));

            if (toDelete.length) {
                await tx
                    .delete(classExam)
                    .where(
                        and(
                            eq(classExam.examId, id),
                            inArray(classExam.classId, toDelete)
                        )
                    )
            }

            // Update class-exam
            for (const classId of toInsert) {
                const conflict = await tx.query.classExam.findFirst({
                    where: and(
                        eq(classExam.classId, classId),
                        eq(classExam.date, date),
                        lt(classExam.startTime, normalizeTime(endTime)),
                        gt(classExam.endTime, normalizeTime(startTime))
                    )
                });

                if (conflict) {
                    throw new Error("Exam time conflicts with existing exams");
                }

                await tx
                    .insert(classExam)
                    .values({
                        examId: id,
                        classId,
                        date,
                        startTime: normalizeTime(startTime),
                        endTime: normalizeTime(endTime),
                    })
            }

            for (const classId of toUpdate) {
                await tx
                    .update(classExam)
                    .set({
                        date,
                        startTime: normalizeTime(startTime),
                        endTime: normalizeTime(endTime),
                    })
                    .where(
                        and(
                            eq(classExam.examId, id),
                            eq(classExam.classId, classId),
                        )
                    )
            }
            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Updated ${name}`,
                    type: "exam.updated"
                })
        });

        return NextResponse.json({success: true, message: "Exam updated successfully"});
    } catch (error: any) {
        console.error("Error updating exam:", error);
        return NextResponse.json({success: false, error: "Failed to update exam"}, {status: 500});
    }
}
