import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {eq, sql} from "drizzle-orm";
import {revenue} from "@/drizzle/schema/revenue-schema";
import {expense} from "@/drizzle/schema/expense-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    try {
        const [revenues, expenses] = await db.transaction(
            async (tx) => {
                const rev = await tx
                    .select({
                        month: sql<string>`date_trunc
                        (
                        ${revenue.paymentDate},
                        'Month'
                        )`,
                        totalRevenue: sql<number>`sum(
                        ${revenue.amount}
                        )`
                    })
                    .from(revenue)
                    .where(eq(revenue.organizationId, organizationId))
                    .groupBy(sql`date_trunc
                    (
                    ${revenue.paymentDate},
                    'Month'
                    )`)

                const exp = await tx
                    .select({
                        month: sql<string>`date_trunc
                        (
                        ${expense.expenseDate},
                        'Month'
                        )`,
                        totalExpense: sql<number>`sum(
                        ${expense.amount}
                        )`
                    })
                    .from(expense)
                    .where(eq(expense.organizationId, organizationId))
                    .groupBy(sql`date_trunc
                    (
                    ${expense.expenseDate},
                    'Month'
                    )`)

                return [rev, exp]
            });

        const map = new Map<string, { name: string; revenue: number; expenses: number }>();

        revenues.forEach(r => {
            map.set(r.month, {name: r.month, revenue: r.totalRevenue ?? 0, expenses: 0})
        })

        expenses.forEach(e => {
            const existing = map.get(e.month);
            if (existing) {
                existing.expenses = e.totalExpense ?? 0;
            } else {
                map.set(e.month, {name: e.month, revenue: 0, expenses: e.totalExpense ?? 0})
            }
        });

        const distribution = Array.from(map.values());

        return NextResponse.json({success: true, distribution}, {status: 200})
    } catch (error: any) {
        return NextResponse.json({success: false, error: error.message}, {status: 400})
    }
}