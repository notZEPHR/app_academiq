import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, desc, eq} from "drizzle-orm";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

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

    const res = await db
        .select({
            id: recentActivity.id,
            title: recentActivity.title,
            description: recentActivity.createdAt
        })
        .from(recentActivity)
        .where(
            and(
                eq(recentActivity.organizationId, organizationId),
                eq(recentActivity.userId, userId)
            )
        )
        .orderBy(desc(recentActivity.createdAt))
        .limit(3)

    return NextResponse.json({success: true, res})
}