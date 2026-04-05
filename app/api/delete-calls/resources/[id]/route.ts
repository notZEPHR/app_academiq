import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {resource} from "@/drizzle/schema/resource-schema";

export const DELETE = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();

    if (!session?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const userId = session.session.userId;

    const {id} = await params;

    if (!id) {
        return NextResponse.json({error: "No resource ID"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            const [resourceRes] = await tx
                .delete(resource)
                .where(
                    and(
                        eq(resource.organizationId, organizationId),
                        eq(resource.id, id)
                    )
                )
                .returning({name: resource.name})

            if (!resourceRes) {
                throw new Error("Resource not found")
            }
            const name = resourceRes.name;

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Removed ${name}`,
                    type: "resource.removed"
                })
        })

        return NextResponse.json({success: true})
    } catch (error) {
        console.error(error)
        return NextResponse.json({error: "DB update failed"}, {status: 500})
    }
}