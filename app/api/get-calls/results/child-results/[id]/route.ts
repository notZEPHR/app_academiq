import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {classes} from "@/drizzle/schema/class-schema";
import {result} from "@/drizzle/schema/result-schema";
import {grades} from "@/drizzle/schema/grade-schema";
import {studentResultSummary} from "@/drizzle/schema/student-result-summary-schema";
import {student} from "@/drizzle/schema/student-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {role, userId, organizationId} = await apiAuthentication();

    if (role !== "parent") {
        return NextResponse.json({success: false, error: "Unauthorized role"}, {status: 401})
    }
    const {id: studentId} = await params;

    if (!studentId) {
        return NextResponse.json({success: false, error: "Invalid Student ID"}, {status: 400})
    }

    try {
        // const res = await db
        //     .select({
        //         id: studentResult.id,
        //         name: student.name,
        //         assessment: result.name,
        //         class: classes.name,
        //         classPosition: studentResultSummary.classPosition,
        //         totalStudents: sql<number>`
        //             (SELECT COUNT(*)
        //              FROM ${student} s
        //              WHERE s.class_id = ${classes.id})
        //         `,
        //         averageScore: studentResultSummary.averageScore,
        //         averageGrade: grades.letterGrade,
        //     })
        //     .from(studentResult)
        //     .innerJoin(student, eq(student.id, studentResult.studentId))
        //     .innerJoin(guardianStudent, eq(guardianStudent.studentId, student.id))
        //     .innerJoin(guardian, eq(guardian.id, guardianStudent.guardianId))
        //     .innerJoin(classes, eq(classes.id, student.classId))
        //     .innerJoin(result, eq(result.id, studentResult.resultId))
        //     .leftJoin(
        //         studentResultSummary,
        //         and(
        //             eq(studentResultSummary.studentId, studentResult.studentId),
        //             eq(studentResultSummary.resultId, result.id),
        //             eq(studentResultSummary.classId, classes.id),
        //         )
        //     )
        //     .leftJoin(grades, eq(grades.id, studentResultSummary.averageGradeId))
        //     .where(
        //         and(
        //             eq(student.organizationId, organizationId),
        //             eq(guardian.organizationId, organizationId),
        //             eq(classes.organizationId, organizationId),
        //             eq(student.id, studentId),
        //             eq(guardian.userId, userId)
        //         )
        //     )

        const res = await db
            .select({
                id: studentResultSummary.id,
                name: student.name,
                assessment: result.name,
                class: classes.name,
                classPosition: studentResultSummary.classPosition,
                totalStudents: sql<number>`
                    (SELECT COUNT(*)
                     FROM ${student} s
                     WHERE s.class_id = ${classes.id})
                `,
                averageScore: studentResultSummary.averageScore,
                averageGrade: grades.letterGrade,
            })
            .from(studentResultSummary)
            .innerJoin(student, eq(student.id, studentResultSummary.studentId))
            .innerJoin(classes, eq(classes.id, studentResultSummary.classId))
            .innerJoin(result, eq(result.id, studentResultSummary.resultId))
            .leftJoin(grades, eq(grades.id, studentResultSummary.averageGradeId))
            .innerJoin(guardianStudent, eq(guardianStudent.studentId, student.id))
            .innerJoin(guardian, eq(guardian.id, guardianStudent.guardianId))
            .where(
                and(
                    eq(studentResultSummary.studentId, studentId),
                    eq(student.organizationId, organizationId),
                    eq(classes.organizationId, organizationId),
                    eq(guardian.userId, userId)
                )
            )

        return NextResponse.json({success: true, res});
    } catch (error: any) {
        console.error(error);
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
