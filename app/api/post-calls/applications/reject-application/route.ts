import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {application} from "@/drizzle/schema/application-schema";
import {and, eq} from "drizzle-orm";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

export const POST = async (req: NextRequest) => {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const organizationId = session.session.activeOrganizationId;
    if (!organizationId) {
        return NextResponse.json({error: "Organization doesn't exist"}, {status: 400})
    }

    const body = await req.json()
    const {id} = body;

    try {
        await db.transaction(async (tx) => {
            const [applicationRes] = await db
                .update(application)
                .set({
                    status: "rejected",
                    reviewedBy: session.user.id,
                    reviewedOn: new Date(),
                })
                .where(
                    and(
                        eq(application.id, id),
                        eq(application.organizationId, organizationId)
                    )
                )
                .returning({name: application.name})

            if (!applicationRes) {
                throw new Error("Application not found")
            }
            const name = applicationRes.name;

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId: session.user.id,
                    title: `Rejected ${name}'s application`,
                    type: "application.rejected"
                })
        })

        return NextResponse.json({success: true})
    } catch (error) {
        console.error(error)
        return NextResponse.json({error: (error as Error).message || "Failed to reject application"}, {status: 500})
    }
}


