import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {editPeriodsSchema} from "@/lib/formSchemas";
import {eq} from "drizzle-orm";
import {period} from "@/drizzle/schema/period-schema";
import {timetable} from "@/drizzle/schema/timetable-schema";

export const PATCH = async (req: Request) => {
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

    const parsed = editPeriodsSchema.safeParse(body)

    if (!parsed.success) {
        return NextResponse.json({success: false, error: "Invalid exam time"}, {status: 400})
    }

    const {periods} = parsed.data

    if (!periods.length) {
        return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            const existingPeriods = await tx.query.period.findMany({
                where: eq(period.organizationId, organizationId)
            })

            // const existingMap = new Map(existingPeriods.map(p => [p.id, p]));
            const incomingIds = new Set(periods.filter(p => p.id).map(p => p.id))

            const toDelete = existingPeriods.filter(p => !incomingIds.has(p.id))
            // Delete from periods table
            for (const p of toDelete) {
                await tx
                    .delete(timetable)
                    .where(eq(timetable.periodId, p.id))

                await tx
                    .delete(period)
                    .where(eq(period.id, p.id))
            }


            // Update periods if existing
            for (const p of periods.filter(p => p.id)) {
                if (p.id) {
                    await tx
                        .update(period)
                        .set({
                            name: p.name,
                            startTime: p.startTime,
                            endTime: p.endTime,
                        })
                        .where(eq(period.id, p.id!))
                }
            }

            const maxPosition = existingPeriods.length
                ? Math.max(...existingPeriods.map(p => p.position))
                : 0

            let nextPosition = maxPosition + 1;

            for (const p of periods.filter(p => !p.id)) {
                await tx
                    .insert(period)
                    .values({
                        organizationId,
                        name: p.name,
                        position: nextPosition++,
                        startTime: p.startTime,
                        endTime: p.endTime,
                    })
            }

            const allPeriods = await tx.query.period.findMany({
                where: eq(period.organizationId, organizationId),
                orderBy: period.position,
            })

            for (const [i, p] of allPeriods.entries()) {
                await tx
                    .update(period)
                    .set({position: i + 1})
                    .where(eq(period.id, p.id))
            }

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Updated periods`,
                    type: "periods.updated"
                })
        });

        return NextResponse.json({success: true, message: "Periods updated successfully"});
    } catch (error: any) {
        console.error("Error updating periods:", error);
        return NextResponse.json({success: false, error: error.message || "Failed to update periods"}, {status: 500});
    }
}
