import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {announcement} from "@/drizzle/schema/announcement-schema";
import {editAnnouncementSchema} from "@/lib/formSchemas";
import {and, eq} from "drizzle-orm";
import {Priority} from "@/types/utils";

type UpdatedAnnouncement = Partial<typeof announcement.$inferInsert>;

export const PATCH = async (req: Request) => {
    const {userId, organizationId} = await apiAuthentication();

    const body = await req.json()

    const {data} = body

    const parsed = editAnnouncementSchema.safeParse(data)

    if (!parsed.success) {
        return NextResponse.json({success: false, error: "Invalid announcement time"}, {status: 400})
    }

    const {id, name, audienceType, group, date, time, priority} = parsed.data
    const roles = audienceType === "roles" ? group : null

    try {
        await db.transaction(async (tx) => {
            const updatedAnnouncement: UpdatedAnnouncement = {
                name,
                audienceType: audienceType as "all" | "roles",
                roles,
                date,
                time,
                priority: priority as Priority,
            }
            await tx.update(announcement)
                .set(updatedAnnouncement)
                .where(
                    and(
                        eq(announcement.organizationId, organizationId),
                        eq(announcement.id, id)
                    )
                )

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Updated ${name}`,
                    type: "announcement.updated"
                })
        });

        return NextResponse.json({success: true, message: "Announcement updated successfully"});
    } catch (error: any) {
        console.error("Error updating announcement:", error);
        return NextResponse.json({success: false, error: "Failed to update announcement"}, {status: 500});
    }
}
