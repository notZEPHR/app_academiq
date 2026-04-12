import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {member} from "@/drizzle/schema/auth-schema";
import {and, eq} from "drizzle-orm";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId
    const userId = session.session.userId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    if (!userId) {
        return NextResponse.json({success: false, error: "User not found"}, {status: 400})
    }

    const [userRes] = await db
        .select({userRole: member.userRole})
        .from(member)
        .where(
            and(
                eq(member.organizationId, organizationId),
                eq(member.userId, userId)
            )
        )

    if (!userRes) {
        return NextResponse.json({success: false, error: "User role not found"}, {status: 400})
    }
    const res = userRes.userRole
    return NextResponse.json({success: true, res})
}