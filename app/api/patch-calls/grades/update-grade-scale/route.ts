import {NextRequest, NextResponse} from "next/server";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {db} from "@/drizzle";
import {eq, inArray, sql} from "drizzle-orm";
import {grades} from "@/drizzle/schema/grade-schema";
import {studentResult} from "@/drizzle/schema/student-result-schema";
import {studentResultSummary} from "@/drizzle/schema/student-result-summary-schema";
import {studentGrade} from "@/drizzle/schema/student-grade-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {gradeScaleSchema} from "@/lib/formSchemas";

type IncomingGrade = {
    letterGrade: string;
    minScore: number;
    maxScore: number;
};

const validateGradeRanges = (grades: IncomingGrade[]) => {
    const sorted = [...grades].sort((a, b) => a.minScore - b.minScore);

    for (let i = 0; i < sorted.length - 1; i++) {
        const current = sorted[i]
        const next = sorted[i + 1]

        if (!current || !next) {
            throw new Error("Invalid grade data")
        }

        if (current.maxScore >= next.minScore) {
            throw new Error("Grade ranges overlap or are invalid")
        }
    }

    return sorted
}

const buildCaseSQL = (column: string, inserted: { id: string, minScore: number, maxScore: number }[]) => {
    const cases = inserted.map((g) => sql`WHEN
    ${sql.raw(column)}
    BETWEEN
    ${g.minScore}
    AND
    ${g.maxScore}
    THEN
    ${g.id}`);
    return sql`CASE
    ${sql.join(cases, sql` `)}
    END::uuid`;
}

export const PATCH = async (req: NextRequest) => {
    const {userId, organizationId} = await apiAuthentication();

    try {
        const body = await req.json();
        const gradeScale = Array.isArray(body?.gradeScale) ? (body.gradeScale as IncomingGrade[]) : [];

        const parsed = gradeScaleSchema.safeParse(gradeScale);
        if (!parsed.success) {
            return NextResponse.json(
                {success: false, error: "Invalid parameters"},
                {status: 400}
            );
        }

        const validated = validateGradeRanges(parsed.data)

        const sortedGrades = [...validated].sort((a, b) => b.maxScore - a.maxScore);

        const result = await db.transaction(async (tx) => {
            const oldGrades = await tx
                .select({id: grades.id})
                .from(grades)
                .where(eq(grades.organizationId, organizationId));

            const oldGradeIds = oldGrades.map((g) => g.id);

            if (oldGradeIds.length) {
                await tx.delete(grades).where(inArray(grades.id, oldGradeIds))
            }

            const inserted = await tx
                .insert(grades)
                .values(
                    sortedGrades.map((g, i) => ({
                        organizationId,
                        letterGrade: g.letterGrade,
                        minScore: g.minScore,
                        maxScore: g.maxScore,
                        points: sortedGrades.length - i,
                    }))
                )
                .returning({id: grades.id, minScore: grades.minScore, maxScore: grades.maxScore});

            if (!inserted.length) {
                throw new Error("Failed to create grades");
            }

            // Remap student_result.grade_id using stored score (only rows currently pointing to old grades)
            const resultCase = buildCaseSQL("score", inserted)
            const avgCase = buildCaseSQL("average_score", inserted)

            await tx
                .update(studentResult)
                .set({gradeId: resultCase, updatedAt: new Date()})
                .where(inArray(studentResult.gradeId, oldGradeIds));

            // Remap student_result_summary.average_grade_id using stored averageScore
            await tx
                .update(studentResultSummary)
                .set({averageGradeId: avgCase, updatedAt: new Date()})
                .where(inArray(studentResultSummary.averageGradeId, oldGradeIds));

            // Remap student_grade.grade_id using stored score (org-scoped table)
            await tx
                .update(studentGrade)
                .set({gradeId: resultCase, updatedAt: new Date()})
                .where(eq(studentGrade.organizationId, organizationId));

            await tx.insert(recentActivity).values({
                organizationId,
                userId,
                title: "Updated organization grades",
                type: "grades.updated",
            });

            return {insertedCount: inserted.length};
        });

        return NextResponse.json({success: true, ...result}, {status: 200});
    } catch (error: any) {
        console.error("Error updating grades:", error);
        return NextResponse.json(
            {success: false, error: error?.message || "Failed to update grades"},
            {status: 500}
        );
    }
};

