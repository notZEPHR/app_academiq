import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {addAnnouncementSchema} from "@/lib/formSchemas";
import {announcement} from "@/drizzle/schema/announcement-schema";
import {Priority} from "@/types/utils";
import {member, organization, user} from "@/drizzle/schema/auth-schema";
import {eq, inArray} from "drizzle-orm";
import {userAnnouncement} from "@/drizzle/schema/user-announcement-schema";
import {capitalizeFirstLetter} from "@/lib/utils";
import {notification} from "@/drizzle/schema/notification-schema";
import {userNotification} from "@/drizzle/schema/user-notification-schema";

type NewAnnouncement = typeof announcement.$inferInsert;
type NewUserAnnouncement = typeof userAnnouncement.$inferInsert;
type NewNotification = typeof notification.$inferInsert;
type NewUserNotification = typeof userNotification.$inferInsert;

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
            const [orgRes] = await tx
                .select({name: organization.name})
                .from(organization)
                .where(eq(organization.id, organizationId))

            if (!orgRes) {
                throw new Error("Organization not found")
            }
            const orgName = orgRes.name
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

            const [announcementRes] = await tx
                .insert(announcement)
                .values(newAnnouncement)
                .returning({id: announcement.id})

            if (!announcementRes) {
                throw new Error("Failed to insert announcement")
            }
            const announcementId = announcementRes.id;

            const newNotification: NewNotification = {
                organizationId,
                type: "announcement",
                title: "New Announcement",
                description: "There is a new announcement",
                href: "/announcements",
            }
            const [notificationRes] = await tx
                .insert(notification)
                .values(newNotification)
                .returning({id: notification.id})

            if (!notificationRes) {
                throw new Error("Failed to insert notification")
            }
            const notificationId = notificationRes.id

            let recipients;

            if (audienceType === "all") {
                recipients = await tx
                    .select({
                        id: user.id,
                        phone: user.phone
                    })
                    .from(user)
                    .innerJoin(member, eq(member.userId, user.id))
                    .where(eq(member.organizationId, organizationId))
            } else {
                recipients = await tx
                    .select({
                        id: user.id,
                        phone: user.phone
                    })
                    .from(user)
                    .innerJoin(member, eq(member.userId, user.id))
                    .where(inArray(member.userRole, roles as string[]))
            }

            const newUserAnnouncement: NewUserAnnouncement[] = recipients.map((recipient) => ({
                announcementId,
                userId: recipient.id,
                isRead: false,
            }))
            const newUserNotification: NewUserNotification[] = recipients.map((recipient) => ({
                notificationId,
                userId: recipient.id,
            }))

            if (newUserAnnouncement.length > 0) {
                await tx
                    .insert(userAnnouncement)
                    .values(newUserAnnouncement)
            }
            if (newUserNotification.length > 0) {
                await tx
                    .insert(userNotification)
                    .values(newUserNotification)
            }

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Added announcement`,
                    type: "announcement.added"
                })

            const payload = {
                source_addr: process.env.CODE_AFRICA_SENDER_NAME,
                message: `There is a new announcement from ${capitalizeFirstLetter(orgName)}. Please log in to your account to view the announcement.`,
                encoding: 0,
                recipients: recipients.map((user, index) => ({
                    recipient_id: index + 1,
                    dest_addr: user.phone,
                }))
            }

            await fetch(process.env.CODE_AFRICA_SEND_URL!, {
                method: "POST",
                headers: {
                    Authorization: `Basic ${Buffer.from(
                        `${process.env.CODE_AFRICA_API_KEY}:${process.env.CODE_AFRICA_SECRET_KEY}`
                    ).toString("base64")}`,
                    'content-type': 'application/json'
                },
                body: JSON.stringify(payload),
            })
        });

        return NextResponse.json({success: true, message: "Announcement added successfully"});
    } catch (error: any) {
        console.error("Error adding announcement:", error);
        return NextResponse.json({success: false, error: error.message || "Failed to add announcement"}, {status: 500});
    }
}
