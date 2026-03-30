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
    const isAdmin = session.user.role === "admin"

    if (!isAdmin) {
        return NextResponse.json({success: false, error: "Not Authorized"}, {status: 401})
    }

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    if (!userId) {
        return NextResponse.json({success: false, error: "User not found"}, {status: 400})
    }

    const rows = await db
        .select({
            id: message.id,
            title: message.title,
            body: message.body,
            time: message.createdAt,
            receiverId: user.id,
            receiverName: user.name,
            receiverImage: user.image,
        })
        .from(message)
        .innerJoin(userMessage, eq(userMessage.messageId, message.id))
        .innerJoin(user, eq(user.id, userMessage.userId))
        .where(
            and(
                eq(message.organizationId, organizationId),
                eq(message.userId, userId)
            )
        )
        .orderBy(desc(message.createdAt))

    const res = Object.values(
        rows.reduce((acc, row) => {
            if (!acc[row.id]) {
                acc[row.id] = {
                    id: row.id,
                    title: row.title,
                    body: row.body,
                    time: row.time,
                    receivers: [],
                    type: "sent",
                };
            }

            acc[row.id].receivers.push({
                id: row.receiverId,
                name: row.receiverName,
                image: row.receiverImage,
            });

            return acc;
        }, {} as Record<string, any>)
    );
    return NextResponse.json({success: true, res})
}