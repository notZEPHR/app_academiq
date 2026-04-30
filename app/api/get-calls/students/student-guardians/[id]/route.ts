import {db} from "@/drizzle";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {and, eq} from "drizzle-orm";
import {member, user} from "@/drizzle/schema/auth-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";


export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {organizationId} = await apiAuthentication();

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
        .innerJoin(member, eq(member.userId, user.id))
        .where(
            and(
                eq(member.organizationId, organizationId),
                eq(guardianStudent.studentId, studentId),
                eq(guardian.archived, false)
            )
        )

    return NextResponse.json(res)
}