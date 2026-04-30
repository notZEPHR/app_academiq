import {db} from "@/drizzle";
import {eq, sql} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {revenue} from "@/drizzle/schema/revenue-schema";

export const GET = async () => {
    const {role, organizationId} = await apiAuthentication();

    if (role !== "admin" && role !== "secretary") {
        return NextResponse.json({success: false, error: "Unauthorized role"}, {status: 401})
    }

    const res = await db
        .select({
            name: sql<string>`date_trunc
            ('month',
            ${revenue.createdAt}
            )`,
            revenue: sql<number>`SUM(
            ${revenue.amount}
            )`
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