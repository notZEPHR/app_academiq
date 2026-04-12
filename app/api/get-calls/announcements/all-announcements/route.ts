import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, desc, eq, or, sql} from "drizzle-orm";
import {announcement} from "@/drizzle/schema/announcement-schema";
import {userAnnouncement} from "@/drizzle/schema/user-announcement-schema";
import {member} from "@/drizzle/schema/auth-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId
    const userId = session.session.userId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    if (!userId) {
        return NextResponse.json({success: false, error: "User not found"}, {status: 400})
    }

    try {
        const res = await db
            .select({
                id: announcement.id,
                name: announcement.name,
                date: announcement.date,
                time: announcement.time,
                audienceType: announcement.audienceType,
                group: sql<string[]>`
                    COALESCE(
                        ${announcement.roles}, ARRAY[]::text[]
                    )
                `,
                priority: announcement.priority,
                isRead: sql<boolean>`
                    COALESCE(
                        ${userAnnouncement.isRead}, false
                    )
                `,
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
                        eq(announcement.audienceType, "all"),
                        and(
                            eq(announcement.audienceType, "roles"),
                            sql`${member.userRole}
                            = ANY(
                            ${announcement.roles}
                            )`
                        )
                    )
                )
            )
            .orderBy(
                sql`COALESCE(
                ${userAnnouncement.isRead},
                false
                )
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
    } catch (error: any) {
        console.error("Error getting announcements:", error)
        return NextResponse.json({success: false, error: "Error retrieving announcements"})
    }
}