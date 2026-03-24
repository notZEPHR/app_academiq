import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, or, sql} from "drizzle-orm";
import {announcement} from "@/drizzle/schema/announcement-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const role = session.user.userRole

    if (!role) {
        return NextResponse.json({success: false, error: "User role not found"}, {status: 400})
    }

    const res = await db
        .select({
            id: announcement.id,
            title: announcement.name,
            description: announcement.date,
            time: announcement.time,
        })
        .from(announcement)
        .where(
            and(
                eq(announcement.organizationId, organizationId),
                or(
                    sql`${role}
                    IN ('admin', 'secretary')`,
                    or(
                        eq(announcement.audienceType, "all"),
                        and(
                            eq(announcement.audienceType, "roles"),
                            sql`${role}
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