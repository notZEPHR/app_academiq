import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {announcement} from "@/drizzle/schema/announcement-schema";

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
        return NextResponse.json({error: "No announcement ID"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            const [announcementRes] = await tx
                .delete(announcement)
                .where(
                    and(
                        eq(announcement.organizationId, organizationId),
                        eq(announcement.id, id)
                    )
                )
                .returning({name: announcement.name})

            if (!announcementRes) {
                throw new Error("Announcement not found")
            }
            const name = announcementRes.name;

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Removed ${name}`,
                    type: "announcement.removed"
                })
        })

        return NextResponse.json({success: true})
    } catch (error) {
        console.error(error)
        return NextResponse.json({error: "DB update failed"}, {status: 500})
    }
}