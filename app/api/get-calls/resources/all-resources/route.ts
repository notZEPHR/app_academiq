import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {eq} from "drizzle-orm";
import {resource} from "@/drizzle/schema/resource-schema";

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

    const res = await db
        .select({
            id: resource.id,
            name: resource.name,
            type: resource.type,
            size: resource.size,
            resourceKey: resource.resourceKey,
            uploadDate: resource.createdAt,
        })
        .from(resource)
        .where(eq(resource.organizationId, organizationId))

    return NextResponse.json({success: true, res})
}