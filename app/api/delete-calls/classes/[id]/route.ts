import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {classes} from "@/drizzle/schema/class-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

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
        return NextResponse.json({error: "No class ID"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            const [classRes] = await tx
                .delete(classes)
                .where(
                    and(
                        eq(classes.organizationId, organizationId),
                        eq(classes.id, id)
                    )
                )
                .returning({name: classes.name})

            if (!classRes) {
                throw new Error("Class not found")
            }
            const name = classRes.name;

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Removed class ${name}`,
                    type: "class.removed"
                })
        })

        return NextResponse.json({success: true})
    } catch (error) {
        console.error(error)
        return NextResponse.json({error: "DB update failed"}, {status: 500})
    }
}