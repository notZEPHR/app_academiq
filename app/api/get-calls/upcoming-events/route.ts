import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, or, sql} from "drizzle-orm";
import {announcement} from "@/drizzle/schema/announcement-schema";
import {member} from "@/drizzle/schema/auth-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId
    const userId = session.session.userId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const res = await db
        .select({
            id: announcement.id,
            title: announcement.name,
            description: announcement.date,
            time: announcement.time,
        })
        .from(announcement)
        .innerJoin(
            member,
            and(
                eq(member.organizationId, organizationId),
                eq(member.userId, userId)
            )
        )
        .where(
            and(
                eq(announcement.organizationId, organizationId),
                or(
                    sql`${member.userRole}
                    IN ('admin', 'secretary')`,
                    or(
                        eq(announcement.audienceType, "all"),
                        and(
                            eq(announcement.audienceType, "roles"),
                            sql`${member.userRole}
                            = ANY(
                            ${announcement.roles}
                            )`
                        )
                    )
                ),
                sql`${announcement.date}
                >= CURRENT_DATE`
            )
        )
        .orderBy(announcement.date)
        .limit(3)

    return NextResponse.json({success: true, res})
}