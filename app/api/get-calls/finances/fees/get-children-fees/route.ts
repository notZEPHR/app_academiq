import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, desc, eq} from "drizzle-orm";
import {fee} from "@/drizzle/schema/fee-schema";
import {student} from "@/drizzle/schema/student-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";

export const GET = async () => {
    const {userId, role, organizationId} = await apiAuthentication();

    if (role !== "parent") {
        return NextResponse.json({success: false, error: "Unauthorized role"}, {status: 401})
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
            .innerJoin(guardianStudent, eq(guardianStudent.studentId, student.id))
            .innerJoin(guardian, eq(guardian.id, guardianStudent.guardianId))
            .leftJoin(classes, eq(classes.id, fee.classId))
            .where(
                and(
                    eq(fee.organizationId, organizationId),
                    eq(guardian.userId, userId)
                )
            )
            .orderBy(desc(fee.paymentDate))

        return NextResponse.json({success: true, fees})
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: "Failed to fetch fees"}, {status: 500})
    }
}