import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {exam} from "@/drizzle/schema/exam-schema";

export const GET = async () => {
    const {organizationId} = await apiAuthentication();

    try {
        const data = await db.query.exam.findMany({
            where: and(
                eq(exam.organizationId, organizationId),
                eq(exam.archived, false)
            ),
            with: {
                classExam: {
                    with: {
                        class: true
                    }
                }
            }
        })

        const res = data.map(exam => ({
            id: exam.id,
            name: exam.name,
            description: exam.description,
            date: exam.classExam[0]?.date,
            startTime: exam.classExam[0]?.startTime,
            endTime: exam.classExam[0]?.endTime,
            classes: exam.classExam.map(classExam => ({
                id: classExam.classId,
                name: classExam.class.name,
            })),
            status: exam.status,
            archived: exam.archived
        }))

        return NextResponse.json({success: true, res});
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
