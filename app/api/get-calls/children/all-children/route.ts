import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {student} from "@/drizzle/schema/student-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {member, user} from "@/drizzle/schema/auth-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";
import {and, eq} from "drizzle-orm";

export const GET = async () => {
    const {role, userId, organizationId} = await apiAuthentication();

    if (role !== "parent") {
        return NextResponse.json({success: false, error: "Unauthorized role"}, {status: 401})
    }

    try {
        const data = await db
            .select({
                guardianId: guardian.id,
                studentId: student.id,
                studentName: student.name,
                studentImage: student.image,
                classId: classes.id,
                className: classes.name,
            })
            .from(guardian)
            .innerJoin(user, eq(user.id, guardian.userId))
            .innerJoin(
                member,
                and(
                    eq(member.userId, user.id),
                    eq(member.organizationId, organizationId)
                )
            )
            .innerJoin(guardianStudent, eq(guardianStudent.guardianId, guardian.id))
            .innerJoin(student, eq(student.id, guardianStudent.studentId))
            .leftJoin(classes, eq(classes.id, student.classId))
            .where(eq(user.id, userId))

        const res = Object.values(
            data.reduce((acc, row) => {
                if (!acc[row.guardianId]) {
                    acc[row.guardianId] = {
                        id: row.guardianId,
                        children: [],
                    };
                }

                if (row.studentId) {
                    acc[row.guardianId].children.push({
                        id: row.studentId,
                        name: row.studentName,
                        image: row.studentImage,
                        classId: row.classId ?? "N/A",
                        className: row.className ?? "N/A",
                    });
                }

                return acc;
            }, {} as Record<string, any>)
        )

        return NextResponse.json({success: true, res})
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: "Failed to get children"})
    }
}