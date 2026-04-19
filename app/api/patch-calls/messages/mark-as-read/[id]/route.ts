import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {userMessage} from "@/drizzle/schema/user-message-schema";


type MarkMessage = Partial<typeof userMessage.$inferInsert>;

export const PATCH = async (
    _req: Request,
    {params}: { params: Promise<{ id: string }> }
) => {
    const {userId} = await apiAuthentication();

    const {id: messageId} = await params;

    if (!messageId) {
        return NextResponse.json({success: false, error: "No message ID"}, {status: 400})
    }

    try {
        const markMessage: MarkMessage = {
            messageId,
            userId,
            isRead: true
        }
        await db
            .update(userMessage)
            .set(markMessage)

        return NextResponse.json({success: true});
    } catch (error: any) {
        console.error("Error updating message:", error);
        return NextResponse.json({success: false, error: "Failed to update message"}, {status: 500});
    }
}
