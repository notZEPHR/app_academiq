import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {member, user} from "@/drizzle/schema/auth-schema";
import {and, eq} from "drizzle-orm";
import {guardian} from "@/drizzle/schema/guardian-schema";

export const GET = async (
    req: Request,
    {params}: { params: Promise<{ role: string }> }
) => {
    const {organizationId} = await apiAuthentication();

    const {role} = await params;
    if (!role) {
        return NextResponse.json({success: false, error: "Role is required"})
    }

    const {searchParams} = new URL(req.url);
    const rawId = searchParams.get("id")

    const id = rawId && rawId !== "null" ? rawId : null


    const filters = [
        eq(member.organizationId, organizationId),
        eq(member.userRole, role),
    ]

    if (id !== null) {
        filters.push(eq(guardian.id, id))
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
        .innerJoin(
            guardian,
            eq(guardian.userId, user.id)
        )
        .where(
            and(...filters)
        )

    return NextResponse.json({success: true, res})
}