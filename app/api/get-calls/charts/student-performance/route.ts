import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {subject} from "@/drizzle/schema/subject-schema";
import {and, eq, sql} from "drizzle-orm";
import {studentResult} from "@/drizzle/schema/student-result-schema";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";
import {result} from "@/drizzle/schema/result-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";

export const GET = async () => {
    const {userId, organizationId} = await apiAuthentication();

    try {
        const [teacherRes] = await db
            .select({teacherId: teacher.id})
            .from(teacher)
            .where(
                and(
                    eq(teacher.organizationId, organizationId),
                    eq(teacher.userId, userId)
                )
            )

        if (!teacherRes) {
            return NextResponse.json({success: false, error: "Teacher not found"})
        }

        const teacherId = teacherRes.teacherId

        const res = await db
            .select({
                name: subject.name,
                score: sql<number>`ROUND
                (AVG(
                ${studentResult.score}
                )
                )`,
                students: sql<number>`COUNT(DISTINCT
                ${studentResult.studentId}
                )`,
            })
            .from(studentResult)
            .innerJoin(subject, eq(subject.id, studentResult.subjectId))
            .innerJoin(teacherSubject, eq(teacherSubject.subjectId, subject.id))
            .innerJoin(result, eq(result.id, studentResult.resultId))
            .where(
                and(
                    eq(teacherSubject.teacherId, teacherId),
                    eq(result.organizationId, organizationId)
                )
            )
            .groupBy(subject.id, subject.name)
            .orderBy(sql`AVG(
            ${studentResult.score}
            )
            DESC`)

        return NextResponse.json({success: true, res}, {status: 200})
    } catch (error: any) {
        return NextResponse.json({success: false, error: error.message}, {status: 400})
    }
}