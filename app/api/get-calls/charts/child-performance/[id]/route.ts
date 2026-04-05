import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {subject} from "@/drizzle/schema/subject-schema";
import {studentGrade} from "@/drizzle/schema/student-grade-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const {id: studentId} = await params;

    if (!studentId) {
        return NextResponse.json({success: false, error: "No student ID found"}, {status: 400})
    }

    const res = await db
        .select({
            subject: subject.name,
            score: studentGrade.score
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

    return NextResponse.json({success: true, res})
}