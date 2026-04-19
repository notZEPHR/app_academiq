import {db} from "@/drizzle";
import {eq, sql} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {revenue} from "@/drizzle/schema/revenue-schema";

export const GET = async () => {
    const {organizationId} = await apiAuthentication();

    const res = await db
        .select({
            total: sql<bigint>`sum(
            ${revenue.amount}
            )`
        })
        .from(revenue)
        .where(eq(revenue.organizationId, organizationId))

    const total = Number(res[0]?.total ?? 0)

    return NextResponse.json({success: true, total})
}