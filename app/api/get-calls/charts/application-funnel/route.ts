import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {application} from "@/drizzle/schema/application-schema";
import {and, eq, sql} from "drizzle-orm";

export const GET = async () => {
    const {organizationId} = await apiAuthentication();

    const name = sql<string>`date_trunc
    ('month',
    ${application.createdAt}
    )`
    const year = new Date().getFullYear()

    try {
        const res = await db
            .select({
                name,
                accepted: sql<number>`COUNT(*) FILTER (WHERE
                ${application.status}
                =
                'accepted'
                )`,
                pending: sql<number>`COUNT(*) FILTER (WHERE
                ${application.status}
                =
                'pending'
                )`,
                rejected: sql<number>`COUNT(*) FILTER (WHERE
                ${application.status}
                =
                'rejected'
                )`,
            })
            .from(application)
            .where(
                and(
                    eq(application.organizationId, organizationId),
                    eq(application.archived, false),
                    sql`EXTRACT(YEAR FROM
                    ${application.createdAt}
                    )
                    =
                    ${year}`)
            )
            .groupBy(name)
            .orderBy(name)

        return NextResponse.json({success: true, res}, {status: 200})
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({error: error || "Failed to fetch applications funnel data"})
    }
}