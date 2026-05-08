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
import {classSubject} from "@/drizzle/schema/class-subject-schema";

export const GET = async () => {
    const {organizationId} = await apiAuthentication();

    try {
        const res = await db
            .select({
                id: classes.id,
                name: classes.name,
                department: sql`
                    json_build_object
                    (
                        'id',
                    ${department.id},
                    'name',
                    ${department.name}
                    )
                `,
                classTeacher: sql`
                    json_build_object
                    (
                        'id',
                    ${teacher.id},
                    'name',
                    ${user.name}
                    )
                `,
                students: sql<number>`COUNT(DISTINCT
                ${student.id}
                )`,
                subjects: sql<number>`COUNT(DISTINCT
                ${classSubject.subjectId}
                )`
            })
            .from(classes)
            .leftJoin(department, eq(classes.departmentId, department.id))
            .leftJoin(
                teacherClass,
                and(
                    eq(teacherClass.classId, classes.id),
                    eq(teacherClass.isClassHead, true)
                )
            )
            .leftJoin(teacher, eq(teacher.id, teacherClass.teacherId))
            .leftJoin(user, eq(user.id, teacher.userId))
            .leftJoin(student, eq(student.classId, classes.id))
            .leftJoin(classSubject, eq(classSubject.classId, classes.id))
            .where(eq(classes.organizationId, organizationId))
            .groupBy(
                classes.id,
                classes.name,
                department.id,
                department.name,
                teacher.id,
                user.name
            )
            .orderBy(classes.name)

        return NextResponse.json({success: true, res});
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
