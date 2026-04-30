import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {exam} from "@/drizzle/schema/exam-schema";
import {classExam} from "@/drizzle/schema/class-exam-schema";
import {student} from "@/drizzle/schema/student-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {userId, role, organizationId} = await apiAuthentication();

    if (role !== "parent") {
        return NextResponse.json({success: false, error: "Unauthorized role"}, {status: 401})
    }

    const {id: studentId} = await params;

    if (!studentId) {
        return NextResponse.json({success: false, error: "Invalid Student ID"}, {status: 400})
    }

    try {
        const res = await db
            .select({
                id: exam.id,
                name: exam.name,
                description: exam.description,
                date: classExam.date,
                startTime: classExam.startTime,
                endTime: classExam.endTime,
                status: exam.status,
                archived: exam.archived
            })
            .from(exam)
            .innerJoin(classExam, eq(classExam.examId, exam.id))
            .innerJoin(student, eq(student.id, studentId))
            .innerJoin(guardianStudent, eq(guardianStudent.studentId, student.id))
            .innerJoin(guardian, eq(guardian.id, guardianStudent.guardianId))
            .where(
                and(
                    eq(exam.organizationId, organizationId),
                    eq(exam.archived, false),
                    eq(student.organizationId, organizationId),
                    eq(classExam.classId, student.classId),
                    eq(guardian.userId, userId),
                )
            )

        return NextResponse.json({success: true, res});
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
