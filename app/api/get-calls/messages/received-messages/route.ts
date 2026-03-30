import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, desc, eq} from "drizzle-orm";
import {message} from "@/drizzle/schema/message-schema";
import {userMessage} from "@/drizzle/schema/user-message-schema";
import {user} from "@/drizzle/schema/auth-schema";

export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId
    const userId = session.session.userId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    if (!userId) {
        return NextResponse.json({success: false, error: "User not found"}, {status: 400})
    }

    const res = await db
        .select({
            id: message.id,
            title: message.title,
            body: message.body,
            time: userMessage.createdAt,
            isRead: userMessage.isRead,
            senderId: message.userId,
            senderName: user.name,
            senderImage: user.image,
        })
        .from(userMessage)
        .innerJoin(message, eq(userMessage.messageId, message.id))
        .innerJoin(user, eq(user.id, message.userId))
        .where(
            and(
                eq(message.organizationId, organizationId),
                eq(userMessage.userId, userId)
            )
        )
        .orderBy(desc(userMessage.createdAt))

    return NextResponse.json({success: true, res})
}