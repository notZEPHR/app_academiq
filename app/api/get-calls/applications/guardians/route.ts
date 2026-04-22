import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {member, user} from "@/drizzle/schema/auth-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";

export const GET = async (req: NextRequest) => {
    const {organizationId} = await apiAuthentication();

    const {searchParams} = new URL(req.url)
    const nida = searchParams.get("nida")

    if (!nida) {
        return NextResponse.json({success: false, error: "NIDA number is required"}, {status: 400})
    }
    
    try {
        const res = await db
            .select({
                id: guardian.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                gender: user.gender,
                nida: guardian.nida,
                image: user.image,
                address: guardian.address,
                zipCode: guardian.zipCode,
                region: guardian.region,
                relationship: guardianStudent.relationship,
            })
            .from(guardian)
            .innerJoin(user, eq(user.id, guardian.userId))
            .innerJoin(member, eq(member.userId, user.id))
            .innerJoin(guardianStudent, eq(guardianStudent.guardianId, guardian.id))
            .where(
                and(
                    eq(member.organizationId, organizationId),
                    eq(guardian.nida, nida)
                )
            )

        return NextResponse.json({success: true, res}, {status: 200})
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({error: error || "Failed to fetch guardian"})
    }
}