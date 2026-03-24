import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, isNull, or, sql} from "drizzle-orm";
import {announcement} from "@/drizzle/schema/announcement-schema";
import {userAnnouncement} from "@/drizzle/schema/user-announcement-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId
    const userId = session.session.userId
    const role = session.user.userRole

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    if (!userId) {
        return NextResponse.json({success: false, error: "User not found"}, {status: 400})
    }

    const [announcementCount] = await db
        .select({
            count: sql<number>`count(*)`
        })
        .from(announcement)
        .leftJoin(
            userAnnouncement,
            and(
                eq(userAnnouncement.announcementId, announcement.id),
                eq(userAnnouncement.userId, userId)
            )
        )
        .where(
            and(
                eq(announcement.organizationId, organizationId),
                sql`(${announcement.roles} IS NULL OR ${announcement.roles} && ARRAY[${role}])`,
                or(
                    isNull(userAnnouncement.userId),
                    eq(userAnnouncement.isRead, false)
                )
            )
        )

    // const [messageCount] = await db
    //     .select({
    //         count: sql<number>`count(*)`
    //     })
    //     .from(message)
    //     .leftJoin(
    //         userMessage,
    //         and(
    //             eq(userMessage.messageId, message.id),
    //             eq(userMessage.userId, userId)
    //         )
    //     )
    //     .where(
    //         and(
    //             eq(message.organizationId, organizationId),
    //             sql`(${message.roles} IS NULL OR ${message.roles} && ${role})`,
    //             or(isNull(userMessage.messageId), eq(userMessage.isRead, false))
    //         )
    //     )

    return NextResponse.json({
        success: true,
        announcements: Number(announcementCount?.count ?? 0),
        // messages: Number(messageCount?.count ?? 0)
        messages: 3
    })
}