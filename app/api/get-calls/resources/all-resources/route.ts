import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {eq} from "drizzle-orm";
import {resource} from "@/drizzle/schema/resource-schema";

export const GET = async () => {
    const {organizationId} = await apiAuthentication();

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