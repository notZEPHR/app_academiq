import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {exam} from "@/drizzle/schema/exam-schema";

type UpdatedExam = Partial<typeof exam.$inferInsert>;

export const PATCH = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {organizationId} = await apiAuthentication();

    const {id: examId} = await params;

    if (!examId) {
        return NextResponse.json({success: false, error: "Invalid Exam ID"}, {status: 400})
    }

    try {
        const updatedExam: UpdatedExam = {
            archived: true,
            archivedAt: new Date
        }

        await db
            .update(exam)
            .set(updatedExam)
            .where(
                and(
                    eq(exam.organizationId, organizationId),
                    eq(exam.id, examId),
                    eq(exam.archived, false),
                )
            )

        return NextResponse.json({success: true});
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
