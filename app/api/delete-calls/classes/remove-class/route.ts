import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {eq} from "drizzle-orm";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {classes} from "@/drizzle/schema/class-schema";

export const DELETE = async (req: NextRequest) => {
    const session = await apiAuthentication();

    if (!session?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const {id} = await req.json();

    if (!id) {
        return NextResponse.json({error: "No class ID"}, {status: 400})
    }

    try {
        await db
            .delete(classes)
            .where(eq(classes.id, id))

        return NextResponse.json({success: true})
    } catch (error) {
        console.error(error)
        return NextResponse.json({error: "DB update failed"}, {status: 500})
    }
}