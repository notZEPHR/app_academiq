import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq, or, sql} from "drizzle-orm";
import {announcementSchema} from "@/drizzle/schema/announcement-schema";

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
            id: announcementSchema.id,
            title: announcementSchema.name,
            description: announcementSchema.date,
            time: announcementSchema.time,
        })
        .from(announcementSchema)
        .where(
            and(
                eq(announcementSchema.organizationId, organizationId),
                or(
                    sql`${role}
                    IN ('admin', 'secretary')`,
                    or(
                        eq(announcementSchema.category, "all"),
                        and(
                            eq(announcementSchema.category, "roles"),
                            sql`${role}
                            = ANY(
                            ${announcementSchema.receivers}
                            )`
                        )
                    )
                ),
                sql`${announcementSchema.date}
                >= CURRENT_DATE`
            )
        )
        .orderBy(announcementSchema.date)
        .limit(3)

    return NextResponse.json({success: true, res})
}