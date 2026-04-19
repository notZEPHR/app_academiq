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
import {classSubject} from "@/drizzle/schema/class-subject-schema";

export const GET = async () => {
    const {role, userId, organizationId} = await apiAuthentication();

    if (role !== "parent") {
        return NextResponse.json({success: false, error: "Unauthorized role"}, {status: 401})
    }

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
            .innerJoin(student, eq(student.classId, classes.id))
            .innerJoin(guardianStudent, eq(guardianStudent.studentId, student.id))
            .innerJoin(guardian, eq(guardian.id, guardianStudent.guardianId))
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
            .leftJoin(classSubject, eq(classSubject.classId, classes.id))
            .where(
                and(
                    eq(classes.organizationId, organizationId),
                    eq(guardian.userId, userId)
                )
            )
            .groupBy(
                classes.id,
                classes.name,
                department.id,
                department.name,
                teacher.id,
                user.name
            )

        return NextResponse.json({success: true, res});
    } catch (error: any) {
        console.log("The error is:", error)
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
