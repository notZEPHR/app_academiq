import {db} from "@/drizzle";
import {and, eq, sql} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {classes} from "@/drizzle/schema/class-schema";
import {studentFee} from "@/drizzle/schema/student-fee-schema";
import {fee} from "@/drizzle/schema/fee-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const res = await db
        .select({
            class: classes.name,
            totalOutstanding: sql<number>`sum(
            ${studentFee.toPay}
            -
            ${studentFee.amountPaid}
            )`
        })
        .from(studentFee)
        .innerJoin(fee, eq(fee.id, studentFee.feeId))
        .innerJoin(classes, eq(classes.id, fee.classId))
        .where(
            and(
                eq(fee.organizationId, organizationId),
                sql`${studentFee.toPay}
                -
                ${studentFee.amountPaid}
                >
                0`
            )
        )
        .groupBy(classes.name)
        .orderBy(classes.name)

    return NextResponse.json({success: true, res})
}