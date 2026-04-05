import {db} from "@/drizzle";
import {eq, sql} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {expense} from "@/drizzle/schema/expense-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const res = await db
        .select({
            total: sql<bigint>`sum(
            ${expense.amount}
            )`
        })
        .from(expense)
        .where(eq(expense.organizationId, organizationId))

    const total = Number(res[0]?.total ?? 0)

    return NextResponse.json({success: true, total})
}