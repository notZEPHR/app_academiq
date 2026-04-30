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

    console.log("The role is: ", role)

    const {searchParams} = new URL(req.url);
    const rawId = searchParams.get("id")

    const id = rawId && rawId !== "null" ? rawId : null


    const filters = [
        eq(member.organizationId, organizationId),
        eq(member.userRole, role),
    ]

    let query = db
        .selectDistinct({
            id: user.id,
            name: user.name,
        })
        .from(user)
        .innerJoin(member, eq(member.userId, user.id))

    if (role === "parent") {
        query = query.innerJoin(guardian, eq(guardian.userId, user.id))

        if (id !== null) {
            filters.push(eq(guardian.id, id))
        }
    }

    try {
        const res = await query.where(and(...filters))

        return NextResponse.json({success: true, res})
    } catch (error) {
        console.error(error)
        return NextResponse.json({success: false, error: "Failed to fetch recipients from the database"}, {status: 400})
    }
}