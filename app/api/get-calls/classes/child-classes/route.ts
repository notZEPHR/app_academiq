import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {classes} from "@/drizzle/schema/class-schema";
import {department} from "@/drizzle/schema/department-schema";
import {user} from "@/drizzle/schema/auth-schema";
import {student} from "@/drizzle/schema/student-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {teacherClass} from "@/drizzle/schema/teacher-class-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    try {
        const res = await db
            .select({
                id: classes.id,
                name: classes.name,
                departmentName: department.name,
                teacherName: user.name,
                students: sql<number>`COUNT(DISTINCT
                ${student.id}
                )`
            })
            .from(classes)
            .innerJoin(student, eq(student.classId, classes.id))
            .innerJoin(guardianStudent, eq(guardianStudent.studentId, student.id))
            .innerJoin(guardian, eq(guardian.id, guardianStudent.guardianId))
            .leftJoin(department, eq(classes.departmentId, department.id))
            .leftJoin(teacher, eq(teacher.id, teacherClass.teacherId))
            .leftJoin(
                teacherClass,
                and(
                    eq(teacherClass.classId, classes.id),
                    eq(teacherClass.isClassHead, true)
                )
            )
            .leftJoin(user, eq(user.id, teacher.userId))
            .leftJoin(student, eq(student.classId, classes.id))
            .where(
                and(
                    eq(classes.organizationId, organizationId),
                    eq(guardian.userId, session.user.id)
                )
            )
            .groupBy(
                classes.id,
                classes.name,
                department.name,
                user.name
            )

        return NextResponse.json({success: true, res});
    } catch (error: any) {
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
