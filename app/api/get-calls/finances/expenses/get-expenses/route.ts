import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {desc, eq} from "drizzle-orm";
import {expense} from "@/drizzle/schema/expense-schema";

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

    try {
        const expenses = await db
            .select({
                id: expense.id,
                name: expense.name,
                amount: expense.amount,
                expenseDate: expense.expenseDate,
                receiptKey: expense.receiptKey,
            })
            .from(expense)
            .where(eq(expense.organizationId, organizationId))
            .orderBy(desc(expense.expenseDate))

        console.log(expenses)
        return NextResponse.json({success: true, expenses})
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: "Failed to fetch expenses"}, {status: 500})
    }
}