import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {desc, eq} from "drizzle-orm";
import {expense} from "@/drizzle/schema/expense-schema";

export const GET = async () => {
    const {organizationId} = await apiAuthentication();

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