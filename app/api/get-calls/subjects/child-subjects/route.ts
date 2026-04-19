import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {subject} from "@/drizzle/schema/subject-schema";
import {department} from "@/drizzle/schema/department-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {classSubject} from "@/drizzle/schema/class-subject-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";
import {student} from "@/drizzle/schema/student-schema";

export const GET = async () => {
    const {userId, role, organizationId} = await apiAuthentication();

    if (role !== "parent") {
        return NextResponse.json({success: false, error: "Unauthorized role"}, {status: 401})
    }

    const res = await db
        .select({
            id: student.id,
            name: student.name,
            department: sql`
                jsonb_build_object
                (
                    'id',
                ${department.id},
                'name',
                ${department.name}
                )
            `,
            class: sql`
                jsonb_build_object
                (
                    'id',
                ${classes.id},
                'name',
                ${classes.name}
                )
            `,
            subjects: sql`
                COALESCE(
                    json_agg(
                        DISTINCT jsonb_build_object(
                            'id',
                ${subject.id},
                'name',
                ${subject.name}
                )
                )
                FILTER
                (
                WHERE
                ${subject.id}
                IS
                NOT
                NULL
                ),
                '[]'
                )
            `,
        })
        .from(student)
        .innerJoin(classes, eq(classes.id, student.classId))
        .innerJoin(department, eq(department.id, classes.departmentId))
        .innerJoin(guardianStudent, eq(guardianStudent.studentId, student.id))
        .innerJoin(
            guardian,
            and(
                eq(guardian.userId, userId),
                eq(guardianStudent.guardianId, guardian.id),
            )
        )
        .leftJoin(classSubject, eq(classSubject.classId, classes.id))
        .leftJoin(subject, eq(subject.id, classSubject.subjectId))
        .where(eq(student.organizationId, organizationId))
        .groupBy(
            student.id,
            student.name,
            department.id,
            department.name,
            classes.id,
            classes.name
        )


    return NextResponse.json({success: true, res})
}