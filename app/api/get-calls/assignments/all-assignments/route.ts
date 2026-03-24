import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {eq} from "drizzle-orm";
import {assignment} from "@/drizzle/schema/assignment-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    try {
        // const res = await db
        //     .select({
        //         id: exam.id,
        //         name: exam.name,
        //         description: exam.description,
        //         date: classExam.date,
        //         startTime: classExam.startTime,
        //         endTime: classExam.endTime,
        //         classes: sql`COALESCE(json_agg
        //         (json_build_object(
        //             'id',
        //         ${classes.id},
        //         'name',
        //         ${classes.name}
        //         )
        //         )
        //         FILTER
        //         (
        //         WHERE
        //         ${classes.id}
        //         IS
        //         NOT
        //         NULL
        //         ),
        //         '[]'
        //         )`.as("classes"),
        //         status: classExam.status,
        //     })
        //     .from(exam)
        //     .leftJoin(classExam, eq(classExam.examId, exam.id))
        //     .leftJoin(classes, eq(classes.id, classExam.classId))
        //     .where(eq(exam.organizationId, organizationId))

        const data = await db.query.assignment.findMany({
            where: eq(assignment.organizationId, organizationId),
            with: {
                classAssignment: {
                    with: {
                        class: true
                    }
                }
            }
        })

        const res = data.map(assignment => ({
            id: assignment.id,
            name: assignment.name,
            description: assignment.description,
            deadlineDate: assignment.deadlineDate,
            createdBy: assignment.createdBy,
            classes: assignment.classAssignment.map(classAssignment => ({
                id: classAssignment.classId,
                name: classAssignment.class.name,
            })),
            status: assignment.status,
        }))

        return NextResponse.json({success: true, res});
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
