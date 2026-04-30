import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, between, eq, sql} from "drizzle-orm";
import {classes} from "@/drizzle/schema/class-schema";
import {result} from "@/drizzle/schema/result-schema";
import {studentResult} from "@/drizzle/schema/student-result-schema";
import {classResult} from "@/drizzle/schema/class-result-schema";
import {grades} from "@/drizzle/schema/grade-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {organizationId} = await apiAuthentication();

    const {id: classId} = await params;

    if (!classId) {
        return NextResponse.json({success: false, error: "Invalid Class ID"}, {status: 400})
    }

    try {
        const classStats = db
            .select({
                id: result.id,
                class: sql`
                    jsonb_build_object
                    (
                        'id',
                    ${classes.id},
                    'name',
                    ${classes.name}
                    )
                `.as("class"),
                exam: sql<string>`${result.name}`.as("exam"),
                students: sql<number>`COUNT(
                DISTINCT
                ${studentResult.studentId}
                )`.as("student"),
                score: sql<number>`ROUND
                (AVG(
                ${studentResult.score}
                )
                )`.as("score"),
            })
            .from(result)
            .innerJoin(studentResult, eq(studentResult.resultId, result.id))
            .innerJoin(classResult, eq(classResult.resultId, result.id))
            .innerJoin(classes, eq(classes.id, classResult.classId))
            .where(
                and(
                    eq(result.organizationId, organizationId),
                    eq(classes.id, classId),
                    eq(result.archived, false),
                )
            )
            .groupBy(result.id, classes.id, classes.name, result.name)
            .as("class_stats")

        const res = await db
            .select({
                id: classStats.id,
                class: classStats.class,
                exam: classStats.exam,
                students: classStats.students,
                score: classStats.score,
                grade: grades.letterGrade,
            })
            .from(classStats)
            .innerJoin(
                grades,
                and(
                    eq(grades.organizationId, organizationId),
                    between(
                        classStats.score,
                        grades.minScore,
                        grades.maxScore
                    )
                )
            )
            .orderBy(classStats.exam)

        return NextResponse.json({success: true, res});
    } catch (error: any) {
        console.error(error);
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
