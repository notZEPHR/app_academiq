import {db} from "@/drizzle";
import {student} from "@/drizzle/schema/student-schema";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {user} from "@/drizzle/schema/auth-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {and, eq} from "drizzle-orm";
import {teacherClass} from "@/drizzle/schema/teacher-class-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";


export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const res = await db
        .select({
            id: student.id,
            name: student.name,
            admissionNumber: student.admissionNumber,
            status: student.status,
            class: classes.name,
            classTeacher: user.name,
        })
        .from(student)
        .innerJoin(classes, eq(classes.id, student.classId))
        .leftJoin(
            teacherClass,
            and(
                eq(teacherClass.classId, student.classId),
                eq(teacherClass.isClassHead, true)
            )
        )
        .leftJoin(
            teacher,
            eq(teacher.id, teacherClass.teacherId)
        )
        .leftJoin(
            user,
            eq(user.id, teacher.userId)
        )
        .where(eq(student.organizationId, organizationId))

    return NextResponse.json(res)
}