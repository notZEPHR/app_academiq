import {db} from "@/drizzle";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {user} from "@/drizzle/schema/auth-schema";
import {eq} from "drizzle-orm";
import {teacherClass} from "@/drizzle/schema/teacher-class-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {subject} from "@/drizzle/schema/subject-schema";
import {classSubject} from "@/drizzle/schema/class-subject-schema";


export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const {id: classId} = await params;

    if (!classId) {
        return NextResponse.json({success: false, error: "Invalid student ID"}, {status: 400})
    }

    const res = await db
        .select({
            id: subject.id,
            name: subject.name,
            teachers: user.name,
        })
        .from(classSubject)
        .innerJoin(subject, eq(classSubject.subjectId, subject.id))
        .innerJoin(teacherClass, eq(teacherClass.classId, classSubject.classId))
        .innerJoin(teacher, eq(teacher.id, teacherClass.teacherId))
        .innerJoin(user, eq(user.id, teacher.userId))
        .where(eq(classSubject.classId, classId))

    return NextResponse.json(res)
}