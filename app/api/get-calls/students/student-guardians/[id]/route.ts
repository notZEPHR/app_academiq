import {db} from "@/drizzle";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {eq} from "drizzle-orm";
import {user} from "@/drizzle/schema/auth-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";


export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const {id: studentId} = await params;

    if (!studentId) {
        throw new Error("Student ID not found")
    }
    const res = await db
        .select({
            id: guardian.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            image: user.image,
            nida: guardian.nida,
            address: guardian.address,
            relationship: guardianStudent.relationship,
        })
        .from(guardianStudent)
        .innerJoin(guardian, eq(guardian.id, guardianStudent.guardianId))
        .innerJoin(user, eq(user.id, guardian.userId))
        .where(eq(guardianStudent.studentId, studentId))

    return NextResponse.json(res)
}