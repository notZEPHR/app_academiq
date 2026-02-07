import {db} from "@/drizzle";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {and, desc, eq} from "drizzle-orm";
import {studentGrade} from "@/drizzle/schema/student-grade-schema";
import {subject} from "@/drizzle/schema/subject-schema";
import {user} from "@/drizzle/schema/auth-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";


export const GET = async (req: NextRequest) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const studentId = req.headers.get("x-student-id");

    if (!studentId) {
        throw new Error("Student ID not found")
    }

    const res = await db
        .select({
            id: studentGrade.id,
            subject: subject.name,
            assessment: studentGrade.assessment,
            score: studentGrade.score,
            teacher: user.name,
        })
        .from(studentGrade)
        .innerJoin(subject, eq(subject.id, studentGrade.subjectId))
        .leftJoin(teacherSubject, eq(teacherSubject.subjectId, subject.id))
        .leftJoin(teacher, eq(teacher.id, teacherSubject.teacherId))
        .leftJoin(user, eq(user.id, teacher.userId))
        .where(
            and(
                eq(studentGrade.organizationId, organizationId),
                eq(studentGrade.studentId, studentId)
            )
        )
        .orderBy(desc(studentGrade.createdAt))
        .limit(5)

    return NextResponse.json(res)
}