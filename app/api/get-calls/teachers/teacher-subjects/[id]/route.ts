import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {classes} from "@/drizzle/schema/class-schema";
import {subject} from "@/drizzle/schema/subject-schema";
import {classSubject} from "@/drizzle/schema/class-subject-schema";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {organizationId} = await apiAuthentication();

    const {id: teacherId} = await params;

    if (!teacherId) {
        return NextResponse.json({success: false, error: "Invalid teacher ID"}, {status: 400})
    }

    try {
        const res = await db
            .select({
                id: subject.id,
                name: subject.name,
                classes: classes.name,
            })
            .from(teacherSubject)
            .innerJoin(subject, eq(subject.id, teacherSubject.subjectId))
            .innerJoin(classSubject, eq(classSubject.subjectId, subject.id))
            .innerJoin(classes, eq(classes.id, classSubject.classId))
            .where(
                and(
                    eq(teacherSubject.teacherId, teacherId),
                    eq(subject.organizationId, organizationId),
                    eq(classes.organizationId, organizationId),
                )
            )
        return NextResponse.json(res)
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({error: error.message}, {status: 500})
    }
}