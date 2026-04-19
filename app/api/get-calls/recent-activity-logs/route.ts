import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, desc, eq} from "drizzle-orm";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

export const GET = async () => {
    const {userId, organizationId} = await apiAuthentication();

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