import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, desc, eq, isNull} from "drizzle-orm";
import {notification} from "@/drizzle/schema/notification-schema";
import {userNotification} from "@/drizzle/schema/user-notification-schema";

export const GET = async () => {
    const {userId, organizationId} = await apiAuthentication();

    const res = await db
        .select({
            id: notification.id,
            type: notification.type,
            title: notification.title,
            description: notification.description,
            href: notification.href,
            createdAt: notification.createdAt,
            read: userNotification.isRead,
        })
        .from(userNotification)
        .innerJoin(notification, eq(userNotification.notificationId, notification.id))
        .where(
            and(
                eq(notification.organizationId, organizationId),
                eq(userNotification.userId, userId),
                eq(userNotification.isRead, false),
                isNull(userNotification.dismissedAt)
            )
        )
        .orderBy(desc(notification.createdAt))

    return NextResponse.json({success: true, res})
}