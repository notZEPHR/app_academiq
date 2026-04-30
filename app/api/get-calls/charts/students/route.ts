import {db} from "@/drizzle";
import {eq, sql} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {student} from "@/drizzle/schema/student-schema";

export const GET = async () => {
    const {role, organizationId} = await apiAuthentication();

    if (role !== "admin" && role !== "secretary") {
        return NextResponse.json({success: false, error: "Unauthorized role"}, {status: 401})
    }

    const res = await db
        .select({
            name: sql<string>`date_trunc
            ('month',
            ${student.enrollmentDate}
            )`,
            students: sql<number>`count(*)`
        })
        .from(student)
        .where(eq(student.organizationId, organizationId))
        .groupBy(sql`date_trunc
        ('month',
        ${student.enrollmentDate}
        )`)
        .orderBy(sql`date_trunc
        ('month',
        ${student.enrollmentDate}
        )`)

    return NextResponse.json({success: true, res})
}