import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, or, sql} from "drizzle-orm";
import {announcement} from "@/drizzle/schema/announcement-schema";
import {userAnnouncement} from "@/drizzle/schema/user-announcement-schema";
import {message} from "@/drizzle/schema/message-schema";
import {userMessage} from "@/drizzle/schema/user-message-schema";
import {member} from "@/drizzle/schema/auth-schema";

export const GET = async () => {
    const {userId, organizationId} = await apiAuthentication();

    const [announcementCount] = await db
        .select({
            count: sql<number>`count(*)`
        })
        .from(announcement)
        .innerJoin(
            member,
            and(
                eq(member.organizationId, organizationId),
                eq(member.userId, userId)
            )
        )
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
                or(
                    sql`${member.userRole}
                    = 'admin'`,
                    sql`(${announcement.roles} IS NULL)`,
                    sql`${member.userRole}
                    = ANY(
                    ${announcement.roles}
                    )`
                ),
                sql`COALESCE(
                ${userAnnouncement.isRead},
                false
                )
                =
                false`
            )
        )

    const [messageCount] = await db
        .select({
            count: sql<number>`count(*)`
        })
        .from(userMessage)
        .innerJoin(message, eq(userMessage.messageId, message.id))
        .where(
            and(
                eq(message.organizationId, organizationId),
                eq(userMessage.userId, userId),
                eq(userMessage.isRead, false),
            )
        )

    return NextResponse.json({
        success: true,
        announcements: Number(announcementCount?.count ?? 0),
        messages: Number(messageCount?.count ?? 0)
    })
}