import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {createPeriodsSchema} from "@/lib/formSchemas";
import {and, eq, or} from "drizzle-orm";
import {period} from "@/drizzle/schema/period-schema";

export const POST = async (req: Request) => {
    const session = await apiAuthentication();
    if (!session?.user) {
        return NextResponse.json({success: false, error: "User not found"}, {status: 400})
    }

    const userId = session.session.userId;

    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const body = await req.json()

    const parsed = createPeriodsSchema.safeParse(body)

    if (!parsed.success) {
        return NextResponse.json({success: false, error: "Invalid exam time"}, {status: 400})
    }

    const {periods} = parsed.data

    if (!periods.length) {
        return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            // Insert into periods table
            for (const [i, p] of periods.entries()) {
                const conflict = await tx.query.period.findFirst({
                    where: or(
                        and(eq(period.organizationId, organizationId), eq(period.name, p.name)),
                        and(eq(period.organizationId, organizationId), eq(period.startTime, p.startTime)),
                        and(eq(period.organizationId, organizationId), eq(period.endTime, p.endTime)),
                    )
                })

                if (conflict) {
                    throw new Error(`Period conflict: ${p.name} at ${p.startTime} - ${p.endTime} already exists`)
                }

                await tx
                    .insert(period)
                    .values({
                        organizationId,
                        name: p.name,
                        position: i + 1,
                        startTime: p.startTime,
                        endTime: p.endTime,
                    });
            }

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Created periods`,
                    type: "periods.created"
                })
        });

        return NextResponse.json({success: true, message: "Periods created successfully"});
    } catch (error: any) {
        console.error("Error creating periods:", error);
        return NextResponse.json({success: false, error: error.message || "Failed to create periods"}, {status: 500});
    }
}
