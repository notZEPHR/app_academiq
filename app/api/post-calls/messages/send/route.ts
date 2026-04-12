import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {sendMessageSchema} from "@/lib/formSchemas";
import {message} from "@/drizzle/schema/message-schema";
import {Role} from "@/lib/sidebar-data";
import {userMessage} from "@/drizzle/schema/user-message-schema";
import {member, organization, user} from "@/drizzle/schema/auth-schema";
import {and, eq, inArray} from "drizzle-orm";
import {capitalizeFirstLetter, getSmsErrorMessage} from "@/lib/utils";
import {notification} from "@/drizzle/schema/notification-schema";
import {userNotification} from "@/drizzle/schema/user-notification-schema";

type NewMessage = typeof message.$inferInsert;
type NewUserMessage = typeof userMessage.$inferInsert;
type NewNotification = typeof notification.$inferInsert;
type NewUserNotification = typeof userNotification.$inferInsert

export const POST = async (req: Request) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const userId = session.session.userId

    const data = await req.json()

    const parsed = sendMessageSchema.safeParse(data)

    if (!parsed.success) {
        return NextResponse.json({success: false, error: "Invalid parameters"}, {status: 400})
    }

    const {title, category, recipient, body} = parsed.data

    try {
        const messagesRes = await db.transaction(async (tx) => {
            const [orgRes] = await tx
                .select({name: organization.name})
                .from(organization)
                .where(eq(organization.id, organizationId))


            if (!orgRes) {
                throw new Error("Organization name unavailable")
            }
            const orgName = orgRes.name;

            // Add message to database
            const newMessage: NewMessage = {
                organizationId,
                userId,
                title,
                category: category as Role,
                body,
            }
            const [messageRes] = await tx
                .insert(message)
                .values(newMessage)
                .returning({id: message.id})

            if (!messageRes) {
                throw new Error("No message ID received from database")
            }

            const messageId = messageRes.id;

            const userRes = await tx
                .select({
                    id: user.id,
                    phone: user.phone
                })
                .from(user)
                .innerJoin(
                    member,
                    eq(member.userId, user.id)
                )
                .where(
                    and(
                        eq(member.organizationId, organizationId),
                        inArray(user.id, recipient)
                    )
                )

            if (userRes.length === 0) {
                throw new Error("User details unavailable")
            }

            const newUserMessage: NewUserMessage[] = userRes.map((user) => ({
                messageId,
                userId: user.id,
                phone: user.phone?.trim(),
                notificationStatus: (user.phone?.trim() && user.phone.trim().length === 12) ? "pending" : "failed" as "pending" | "sent" | "failed"
            }))
            await tx
                .insert(userMessage)
                .values(newUserMessage)


            // Send Notification
            const newNotification: NewNotification = {
                organizationId,
                type: "announcement",
                title: "New Announcement",
                description: "There is a new announcement",
                href: "/messages",
            }
            const [notificationRes] = await tx
                .insert(notification)
                .values(newNotification)
                .returning({id: notification.id})

            if (!notificationRes) {
                throw new Error("Failed to insert notification")
            }
            const notificationId = notificationRes.id

            const newUserNotification: NewUserNotification[] = userRes.map((user) => ({
                notificationId,
                userId: user.id,
            }))

            await tx
                .insert(userNotification)
                .values(newUserNotification)

            await tx.insert(recentActivity).values({
                organizationId,
                userId,
                title: `Sent a message to ${recipient.length} ${recipient.length > 1 ? "users" : "user"}`,
                type: "message.sent"
            })

            return {userRes, orgName, messageId}
        });


        const validUsers = messagesRes.userRes.filter(u => u.phone)

        if (validUsers.length === 0) {
            await db
                .update(message)
                .set({status: "failed"})
                .where(eq(message.id, messagesRes.messageId))

            return NextResponse.json({success: false, error: "No valid phone numbers"}, {status: 119})
        }

        const payload = {
            source_addr: process.env.CODE_AFRICA_SENDER_NAME,
            message: `You have received a message from ${capitalizeFirstLetter(messagesRes.orgName)}. Please log in to your account to view the message.`,
            encoding: 0,
            recipients: validUsers.map((user, index) => ({
                recipient_id: index + 1,
                dest_addr: user.phone,
            }))
        }

        const res = await fetch(process.env.CODE_AFRICA_SEND_URL!, {
            method: "POST",
            headers: {
                Authorization: `Basic ${Buffer.from(
                    `${process.env.CODE_AFRICA_API_KEY}:${process.env.CODE_AFRICA_SECRET_KEY}`
                ).toString("base64")}`,
                'content-type': 'application/json'
            },
            body: JSON.stringify(payload),
        })

        const results = await res.json()

        if (!res.ok || results.code !== 100) {
            const errorMessage = getSmsErrorMessage(results.code)
            await db
                .update(message)
                .set({
                    status: "failed",
                    providerErrorResponse: errorMessage,
                })
                .where(eq(message.id, messagesRes.messageId))

            return NextResponse.json({success: false, error: errorMessage, providerCode: results.code}, {status: 400})
        }

        let status: "sent" | "partial" = "sent"

        if (results.invalid > 0) {
            status = 'partial'
        }

        await db
            .update(message)
            .set({
                requestId: results.request_id,
                status
            })
            .where(eq(message.id, messagesRes.messageId))

        return NextResponse.json({success: true, message: "Message sent successfully"});
    } catch (error: any) {
        console.error("Error sending message:", error);
        return NextResponse.json(
            {
                success: false,
                error: "Internal server error. Please try again later."
            },
            {status: 500}
        );
    }
}
