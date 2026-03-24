import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {addAnnouncementSchema} from "@/lib/formSchemas";
import {announcement} from "@/drizzle/schema/announcement-schema";
import {Priority} from "@/types/utils";

type NewAnnouncement = typeof announcement.$inferInsert;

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

    const parsed = addAnnouncementSchema.safeParse(body)

    if (!parsed.success) {
        return NextResponse.json({success: false, error: "Invalid parameters"}, {status: 400})
    }

    const {name, audienceType, date, priority, group, time} = parsed.data
    const roles = audienceType === "roles" ? group : null

    try {
        await db.transaction(async (tx) => {
            // Insert into announcement table
            const newAnnouncement: NewAnnouncement = {
                name,
                organizationId,
                audienceType: audienceType as "all" | "roles",
                roles,
                date,
                time,
                priority: priority as Priority,
            }

            await tx
                .insert(announcement)
                .values(newAnnouncement)

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Added announcement`,
                    type: "announcement.added"
                })
        });

        return NextResponse.json({success: true, message: "Announcement added successfully"});
    } catch (error: any) {
        console.error("Error adding announcement:", error);
        return NextResponse.json({success: false, error: error.message || "Failed to add announcement"}, {status: 500});
    }
}
