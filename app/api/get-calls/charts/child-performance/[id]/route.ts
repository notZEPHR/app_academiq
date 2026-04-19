import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {subject} from "@/drizzle/schema/subject-schema";
import {studentGrade} from "@/drizzle/schema/student-grade-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {organizationId} = await apiAuthentication();

    const {id: studentId} = await params;

    if (!studentId) {
        return NextResponse.json({success: false, error: "No student ID found"}, {status: 400})
    }

    const res = await db
        .select({
            name: subject.name,
            score: sql<number>`ROUND
            (AVG(
            ${studentGrade.score}
            )
            )`
        })
        .from(studentGrade)
        .innerJoin(subject, eq(subject.id, studentGrade.subjectId))
        .where(
            and(
                eq(studentGrade.organizationId, organizationId),
                eq(studentGrade.studentId, studentId),
            )
        )
        .orderBy(subject.name)
        .groupBy(subject.name)

    return NextResponse.json({success: true, res})
}