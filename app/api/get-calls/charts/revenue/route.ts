import {db} from "@/drizzle";
import {eq, sql} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {revenue} from "@/drizzle/schema/revenue-schema";

export const GET = async () => {
    const {organizationId} = await apiAuthentication();

    const res = await db
        .select({
            month: sql<string>`date_trunc
            ('month',
            ${revenue.createdAt}
            )`,
            count: sql<number>`count(*)`
        })
        .from(revenue)
        .where(eq(revenue.organizationId, organizationId))
        .groupBy(sql`date_trunc
        ('month',
        ${revenue.createdAt}
        )`)
        .orderBy(sql`date_trunc
        ('month',
        ${revenue.createdAt}
        )`)

    return NextResponse.json({success: true, res})
}