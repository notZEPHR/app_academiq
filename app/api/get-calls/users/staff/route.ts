import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {member, user} from "@/drizzle/schema/auth-schema";
import {and, eq, ne} from "drizzle-orm";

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

    try {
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
                    ne(member.userRole, "teacher")
                )
            )

        return NextResponse.json({success: true, res}, {status: 200})
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: error.message || "Failed to get users"}, {status: 400})
    }
}