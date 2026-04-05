import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {user} from "@/drizzle/schema/auth-schema";
import {department} from "@/drizzle/schema/department-schema";
import {teacherClass} from "@/drizzle/schema/teacher-class-schema";
import {departmentHead} from "@/drizzle/schema/department-head-schema";
import {alias} from "drizzle-orm/pg-core";
import {classes} from "@/drizzle/schema/class-schema";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";
import {subject} from "@/drizzle/schema/subject-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const {id: teacherId} = await params;

    if (!teacherId) {
        return NextResponse.json({success: false, error: "Invalid teacher ID"}, {status: 400})
    }

    try {
        const deptHeadTeacher = alias(teacher, "dept_head_teacher")
        const deptHeadUser = alias(user, "dept_head_user")

        const res = await db
            .select({
                id: teacher.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                dateOfBirth: teacher.dateOfBirth,
                gender: user.gender,
                nida: teacher.nida,
                address: teacher.address,
                region: teacher.region,
                zipCode: teacher.zipCode,
                image: user.image,
                resumeKey: teacher.resumeKey,
                hireDate: teacher.hiredOn,
                department: department.name,
                isDeptHead: teacher.isDeptHead,
                headOfDept: deptHeadUser.name,
                isClassHead: teacherClass.isClassHead,
                headOfClass: sql<string | null>`CASE WHEN
                ${teacherClass.isClassHead}
                =
                true
                THEN
                ${classes.name}
                ELSE
                NULL
                END`,
                subjectCount: sql<number>`COUNT(DISTINCT
                ${teacherSubject.subjectId}
                )`,
                subjects: sql`json_agg
                (json_build_object('id',
                ${subject.id},
                'name',
                ${subject.name}
                )
                )`,
                status: teacher.status,
            })
            .from(teacher)
            .innerJoin(user, eq(user.id, teacher.userId))
            .leftJoin(department, eq(department.id, teacher.departmentId))
            .leftJoin(departmentHead, eq(departmentHead.departmentId, teacher.departmentId))
            .leftJoin(deptHeadTeacher, eq(deptHeadTeacher.id, departmentHead.teacherId))
            .leftJoin(deptHeadUser, eq(deptHeadUser.id, deptHeadTeacher.userId))
            .leftJoin(teacherClass, eq(teacherClass.teacherId, teacher.id))
            .leftJoin(classes, eq(classes.id, teacherClass.classId))
            .leftJoin(teacherSubject, eq(teacherSubject.teacherId, teacher.id))
            .leftJoin(subject, eq(subject.id, teacherSubject.subjectId))
            .where(
                and(
                    eq(teacher.organizationId, organizationId),
                    eq(teacher.id, teacherId)
                )
            )
            .groupBy(teacher.id, user.id, department.id, deptHeadUser.id, teacherClass.isClassHead, classes.name)
        return NextResponse.json(res)
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({error: error.message}, {status: 500})
    }
}