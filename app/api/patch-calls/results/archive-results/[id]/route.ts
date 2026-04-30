import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {result} from "@/drizzle/schema/result-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {and, eq} from "drizzle-orm";

type UpdatedResults = Partial<typeof result.$inferInsert>;

export const PATCH = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {userId, organizationId} = await apiAuthentication();

    const {id: resultId} = await params

    if (!resultId) {
        return NextResponse.json({success: false, error: "No result ID provided"})
    }

    try {
        await db.transaction(async (tx) => {
            const updatedResults: UpdatedResults = {
                archived: true,
                archivedAt: new Date()
            }
            await tx
                .update(result)
                .set(updatedResults)
                .where(
                    and(
                        eq(result.organizationId, organizationId),
                        eq(result.id, resultId)
                    )
                )

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: "Archived results",
                    type: "result.archived"
                })
        });

        return NextResponse.json({success: true, message: "Results archived successfully"});
    } catch (error: any) {
        console.error(error);
        return NextResponse.json({success: false, error: error.message || "Something went wrong"}, {status: 500});
    }
}
