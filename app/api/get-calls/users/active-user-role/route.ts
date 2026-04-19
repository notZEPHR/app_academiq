import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {member} from "@/drizzle/schema/auth-schema";
import {and, eq} from "drizzle-orm";

export const GET = async () => {
    const {userId, organizationId} = await apiAuthentication();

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