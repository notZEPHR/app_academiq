import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, desc, eq} from "drizzle-orm";
import {fee} from "@/drizzle/schema/fee-schema";
import {student} from "@/drizzle/schema/student-schema";
import {classes} from "@/drizzle/schema/class-schema";

export const GET = async (
    _req: Request,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId
    const userId = session.session.userId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    if (!userId) {
        return NextResponse.json({success: false, error: "User not found"}, {status: 400})
    }

    const {id: classId} = await params;

    if (!classId) {
        return NextResponse.json({success: false, error: "No class ID fount"}, {status: 400})
    }

    try {
        const fees = await db
            .select({
                id: fee.id,
                studentName: student.name,
                className: classes.name,
                amount: fee.amount,
                paymentDate: fee.paymentDate,
                receiptKey: fee.receiptKey,
            })
            .from(fee)
            .innerJoin(student, eq(student.id, fee.studentId))
            .innerJoin(classes, eq(classes.id, fee.classId))
            .where(
                and(
                    eq(fee.organizationId, organizationId),
                    eq(fee.classId, classId)
                )
            )
            .orderBy(desc(fee.paymentDate))

        return NextResponse.json({success: true, fees})
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: "Failed to fetch fees"}, {status: 500})
    }
}