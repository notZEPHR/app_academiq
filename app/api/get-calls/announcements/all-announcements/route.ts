import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, desc, eq, or, sql} from "drizzle-orm";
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

    const res = await db
        .select({
            id: announcement.id,
            name: announcement.name,
            date: announcement.date,
            time: announcement.time,
            audienceType: announcement.audienceType,
            group: sql<string[]>`
                COALESCE(
                ${announcement.roles},
                '{}'
                )
            `,
            priority: announcement.priority,
            isRead: sql<boolean>`
                COALESCE(
                ${userAnnouncement.isRead},
                false
                )
            `,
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
                role === "admin"
                    ? sql`true`
                    : or(
                        eq(announcement.audienceType, "all"),
                        and(
                            eq(announcement.audienceType, "roles"),
                            sql`${announcement.roles}
                            IS NOT NULL`,
                            sql`${role}
                            = ANY(
                            ${announcement.roles}
                            )`
                        )
                    )
            )
        )
        .orderBy(
            sql`${userAnnouncement.isRead}
            ASC`,
            sql`
                CASE
                    WHEN
                ${announcement.priority}
                =
                'high'
                THEN
                1
                WHEN
                ${announcement.priority}
                =
                'medium'
                THEN
                2
                ELSE
                3
                END
            `,
            desc(announcement.date)
        )

    return NextResponse.json({success: true, res})
}