import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {department} from "@/drizzle/schema/department-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

export const DELETE = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {userId, organizationId} = await apiAuthentication();

    const {id} = await params

    if (!id) {
        return NextResponse.json({error: "No department ID"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            const [deptRes] = await tx
                .delete(department)
                .where(
                    and(
                        eq(department.organizationId, organizationId),
                        eq(department.id, id)
                    )
                )
                .returning({name: department.name})

            if (!deptRes) {
                throw new Error("Department not found")
            }
            const name = deptRes.name;

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Removed the ${name} department`,
                    type: "department.removed"
                })
        })

        return NextResponse.json({success: true})
    } catch (error: any) {
        if (error.message === "Department not found") {
            return NextResponse.json({error: error.message}, {status: 404})
        }
        console.error(error)
        return NextResponse.json({error: "DB update failed"}, {status: 500})
    }
}