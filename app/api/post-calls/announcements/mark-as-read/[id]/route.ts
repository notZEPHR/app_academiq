import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {userAnnouncement} from "@/drizzle/schema/user-announcement-schema";


type MarkAnnouncement = typeof userAnnouncement.$inferInsert;

export const POST = async (
    _req: Request,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    if (!session?.user) {
        return NextResponse.json({success: false, error: "User not found"}, {status: 400})
    }

    const userId = session.session.userId;

    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }
    const {id: announcementId} = await params;

    if (!announcementId) {
        return NextResponse.json({success: false, error: "No announcement ID"}, {status: 400})
    }

    try {
        const markAnnouncement: MarkAnnouncement = {
            announcementId,
            userId,
            isRead: true,
        }
        await db
            .insert(userAnnouncement)
            .values(markAnnouncement)
            .onConflictDoUpdate({
                target: [userAnnouncement.userId, userAnnouncement.announcementId],
                set: {
                    isRead: true,
                    updatedAt: new Date(),
                },
            })

        return NextResponse.json({success: true});
    } catch (error: any) {
        console.error("Error updating announcement:", error);
        return NextResponse.json({success: false, error: "Failed to update announcement"}, {status: 500});
    }
}
