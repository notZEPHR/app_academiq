import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {subject} from "@/drizzle/schema/subject-schema";
import {and, eq} from "drizzle-orm";
import {studentGrade} from "@/drizzle/schema/student-grade-schema";
import {grades} from "@/drizzle/schema/grade-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ name: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }
    const {name: subjectName} = await params;

    if (!subjectName) {
        return NextResponse.json({success: false, error: "No subject found"}, {status: 400})
    }

    try {

        const res = await db.transaction(
            async (tx) => {
                const [subjectRow] = await tx
                    .select({id: subject.id})
                    .from(subject)
                    .where(
                        and(
                            eq(subject.organizationId, organizationId),
                            eq(subject.name, subjectName)
                        )
                    )

                if (!subjectRow) {
                    throw new Error("Subject not found")
                }

                return tx
                    .select({
                        studentId: studentGrade.studentId,
                        subjectId: studentGrade.subjectId,
                        gradeId: studentGrade.gradeId,
                        gradeName: grades.letterGrade
                    })
                    .from(studentGrade)
                    .leftJoin(grades, eq(grades.id, studentGrade.gradeId))
                    .where(eq(studentGrade.subjectId, subjectRow.id))
            });

        const distribution: Record<string, number> = {};
        res.forEach(r => {
            const grade = r.gradeName ?? "Unknown";
            distribution[grade] = (distribution[grade] || 0) + 1
        });

        return NextResponse.json({success: true, distribution}, {status: 200})
    } catch (error: any) {
        return NextResponse.json({success: false, error: error.message}, {status: 400})
    }
}