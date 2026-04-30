import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {assignment} from "@/drizzle/schema/assignment-schema";

export const GET = async () => {
    const {organizationId} = await apiAuthentication();

    try {
        const data = await db.query.assignment.findMany({
            where: and(
                eq(assignment.organizationId, organizationId),
                eq(assignment.archived, false)
            ),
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
