import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {member, user} from "@/drizzle/schema/auth-schema";
import {and, eq} from "drizzle-orm";

export const GET = async (
    _req: Request,
    {params}: { params: Promise<{ role: string }> }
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

    const {role} = await params;
    if (!role) {
        return NextResponse.json({success: false, error: "Role is required"})
    }

    const res = await db
        .select({
            id: user.id,
            name: user.name,
        })
        .from(user)
        .innerJoin(
            member,
            eq(user.id, member.userId)
        )
        .where(
            and(
                eq(member.organizationId, organizationId),
                eq(member.userRole, role)
            )
        )

    return NextResponse.json({success: true, res})
}