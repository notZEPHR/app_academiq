import {db} from "@/drizzle";
import {eq, sql} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {revenue} from "@/drizzle/schema/revenue-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const res = await db
        .select({
            month: sql<string>`date_trunc
            ('month',
            ${revenue.paymentDate}
            )`,
            count: sql<number>`count(*)`
        })
        .from(revenue)
        .where(eq(revenue.organizationId, organizationId))
        .groupBy(sql`date_trunc
        ('month',
        ${revenue.paymentDate}
        )`)
        .orderBy(sql`date_trunc
        ('month',
        ${revenue.paymentDate}
        )`)

    return NextResponse.json({success: true, res})
}