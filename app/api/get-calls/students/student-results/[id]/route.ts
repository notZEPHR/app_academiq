import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {grades} from "@/drizzle/schema/grade-schema";
import {studentResult} from "@/drizzle/schema/student-result-schema";
import {result} from "@/drizzle/schema/result-schema";
import {subject} from "@/drizzle/schema/subject-schema";
import {studentResultSummary} from "@/drizzle/schema/student-result-summary-schema";
import {alias} from "drizzle-orm/pg-core";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {organizationId} = await apiAuthentication();

    const {id: studentId} = await params

    if (!studentId) {
        return NextResponse.json({success: false, error: "No student ID found"}, {status: 400})
    }

    const averageGrades = alias(grades, "average_grades")

    const res = await db
        .select({
            id: studentResult.id,
            assessment: result.name,
            subject: subject.name,
            grade: grades.letterGrade,
            score: studentResult.score,
            averageScore: studentResultSummary.averageScore,
            averageGrade: averageGrades.letterGrade,
            classPosition: studentResultSummary.classPosition,
        })
        .from(studentResult)
        .innerJoin(result, eq(result.id, studentResult.resultId))
        .innerJoin(subject, eq(subject.id, studentResult.subjectId))
        .innerJoin(grades, eq(grades.id, studentResult.gradeId))
        .leftJoin(studentResultSummary, eq(studentResultSummary.studentId, studentResult.studentId))
        .leftJoin(averageGrades, eq(averageGrades.id, studentResultSummary.averageGradeId))
        .where(
            and(
                eq(result.organizationId, organizationId),
                eq(subject.organizationId, organizationId),
                eq(grades.organizationId, organizationId),
                eq(studentResult.studentId, studentId),
            )
        )

    return NextResponse.json({success: true, res})
}