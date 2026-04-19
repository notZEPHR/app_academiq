import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {application} from "@/drizzle/schema/application-schema";
import {and, eq} from "drizzle-orm";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {apiAuthentication} from "@/lib/server/api-authentication";

type UpdatedApplication = Partial<typeof application.$inferInsert>;

export const POST = async (req: NextRequest) => {
    const {userId, organizationId} = await apiAuthentication();

    const body = await req.json()
    const {id} = body;

    try {
        await db.transaction(async (tx) => {
            const updatedApplication: UpdatedApplication = {
                status: "rejected",
                reviewedBy: userId,
                reviewedOn: new Date(),
            }

            const [applicationRes] = await db
                .update(application)
                .set(updatedApplication)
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
                    userId,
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


