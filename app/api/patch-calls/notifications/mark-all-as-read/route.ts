import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {userNotification} from "@/drizzle/schema/user-notification-schema";
import {and, eq} from "drizzle-orm";


type MarkNotifications = Partial<typeof userNotification.$inferInsert>;

export const PATCH = async () => {
    const session = await apiAuthentication();
    if (!session?.user) {
        return NextResponse.json({success: false, error: "User not found"}, {status: 400})
    }

    const userId = session.session.userId;

    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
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
                    eq(userNotification.isRead, false)
                )
            )

        return NextResponse.json({success: true});
    } catch (error: any) {
        console.error("Error updating user notifications:", error);
        return NextResponse.json({success: false, error: "Failed to mark notification as read"}, {status: 500});
    }
}
