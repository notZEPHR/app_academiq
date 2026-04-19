import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {exam} from "@/drizzle/schema/exam-schema";
import {classExam} from "@/drizzle/schema/class-exam-schema";
import {addExamSchema} from "@/lib/formSchemas";
import {and, eq, gt, lt} from "drizzle-orm";

type NewExam = typeof exam.$inferInsert
type NewClassExam = typeof classExam.$inferInsert

export const POST = async (req: Request) => {
    const {userId, organizationId} = await apiAuthentication();

    const body = await req.json()

    const {data} = body

    const parsed = addExamSchema.safeParse(data)

    if (!parsed.success) {
        return NextResponse.json({success: false, error: "Invalid exam time"}, {status: 400})
    }

    const {name, date, departmentId, classes, startTime, endTime, description} = parsed.data

    const normalizeTime = (time: string) => {
        return time.length === 5 ? `${time}:00` : time;
    }

    if (!name || !date || !departmentId || !startTime || !endTime || !classes.length) {
        return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            const newExam: NewExam = {
                name,
                organizationId,
                departmentId,
                description: description ? description : "",
            }
            const [newExamRes] = await tx
                .insert(exam)
                .values(newExam)
                .returning({id: exam.id})

            if (!newExamRes) {
                throw new Error("Failed to insert exam")
            }
            const examId = newExamRes.id;

            // Insert class-exam
            for (const classId of classes) {
                const conflict = await tx.query.classExam.findFirst({
                    where: and(
                        eq(classExam.classId, classId),
                        eq(classExam.date, date),
                        lt(classExam.startTime, normalizeTime(startTime)),
                        gt(classExam.endTime, normalizeTime(endTime)),
                    )
                })

                if (conflict) {
                    throw new Error("Exam time conflicts with another exam")
                }
            }

            const newClassExam: NewClassExam[] = classes.map((classId) => ({
                classId,
                examId,
                date,
                startTime,
                endTime,
            }))
            await tx
                .insert(classExam)
                .values(newClassExam);

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Added ${name}`,
                    type: "exam.added"
                })
        });

        return NextResponse.json({success: true, message: "Exam added successfully"});
    } catch (error: any) {
        console.error("Error adding exam:", error);
        return NextResponse.json({success: false, error: error.message || "Failed to add exam"}, {status: 500});
    }
}
