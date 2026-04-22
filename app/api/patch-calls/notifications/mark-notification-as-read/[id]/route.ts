import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {userNotification} from "@/drizzle/schema/user-notification-schema";
import {and, eq} from "drizzle-orm";


type MarkNotifications = Partial<typeof userNotification.$inferInsert>;

export const PATCH = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {userId} = await apiAuthentication();

    const {id} = await params;
    if (!id) {
        return NextResponse.json({success: false, error: "No notification ID found"}, {status: 400})
    }

    try {
        const markNotifications: MarkNotifications = {
            isRead: true,
            readAt: new Date(),
        }
        await db
            .update(userNotification)
            .set(markNotifications)
            .where(
                and(
                    eq(userNotification.userId, userId),
                    eq(userNotification.notificationId, id),
                    eq(userNotification.isRead, false)
                )
            )

        return NextResponse.json({success: true});
    } catch (error: any) {
        console.error("Error updating user notifications:", error);
        return NextResponse.json({success: false, error: "Failed to mark notification as read"}, {status: 500});
    }
}
