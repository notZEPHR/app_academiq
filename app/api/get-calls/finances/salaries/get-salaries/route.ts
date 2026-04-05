import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, desc, eq} from "drizzle-orm";
import {salary} from "@/drizzle/schema/salary-schema";
import {user} from "@/drizzle/schema/auth-schema";

export const GET = async (req: NextRequest) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId
    const userId = session.session.userId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    if (!userId) {
        return NextResponse.json({success: false, error: "User not found"}, {status: 400})
    }

    const {searchParams} = new URL(req.url);
    const category = searchParams.get("category")

    if (!category) {
        return NextResponse.json({success: false, error: "Salary category not found"}, {status: 400})
    }

    try {
        const salaries = await db
            .select({
                id: salary.id,
                name: user.name,
                category: salary.category,
                amount: salary.amount,
                paymentDate: salary.paymentDate,
            })
            .from(salary)
            .innerJoin(user, eq(user.id, salary.staffId))
            .where(
                and(
                    eq(salary.organizationId, organizationId),
                    eq(salary.category, category)
                )
            )
            .orderBy(desc(salary.paymentDate))

        return NextResponse.json({success: true, salaries})
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: "Failed to fetch salaries"}, {status: 500})
    }
}