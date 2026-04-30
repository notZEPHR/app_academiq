import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {assignment} from "@/drizzle/schema/assignment-schema";
import {classAssignment} from "@/drizzle/schema/class-assignment-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";
import {student} from "@/drizzle/schema/student-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {userId, role, organizationId} = await apiAuthentication();

    if (role !== "parent") {
        return NextResponse.json({success: false, error: "Unauthorized role"}, {status: 401})
    }

    const {id: studentId} = await params;
    if (!studentId) {
        return NextResponse.json({success: false, error: "No student ID found"}, {status: 400})
    }

    try {
        const res = await db
            .select({
                id: assignment.id,
                name: assignment.name,
                description: assignment.description,
                deadlineDate: assignment.deadlineDate,
                createdBy: assignment.createdBy,
                status: assignment.status
            })
            .from(assignment)
            .innerJoin(classAssignment, eq(classAssignment.assignmentId, assignment.id))
            .innerJoin(student, eq(student.id, studentId))
            .innerJoin(guardianStudent, eq(guardianStudent.studentId, student.id))
            .innerJoin(guardian, eq(guardian.id, guardianStudent.guardianId))
            .where(
                and(
                    eq(assignment.organizationId, organizationId),
                    eq(assignment.archived, false),
                    eq(classAssignment.classId, student.classId),
                    eq(guardian.userId, userId)
                )
            )
        return NextResponse.json({success: true, res});
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
