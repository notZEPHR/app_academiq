import {db} from "@/drizzle";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {behaviourNote} from "@/drizzle/schema/behaviour-note-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

type NewBehaviourNote = typeof behaviourNote.$inferInsert;
type Activity = typeof recentActivity.$inferInsert;

export const POST = async (req: NextRequest) => {
    const {userId, organizationId} = await apiAuthentication();

    const {studentId, note, type} = await req.json();

    if (!studentId || !note || !type) {
        return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            const date = new Date().toISOString()
            const newBehaviourNote: NewBehaviourNote = {
                organizationId,
                studentId,
                category: "ethics",
                date,
                note,
                type,
            }

            await tx
                .insert(behaviourNote)
                .values(newBehaviourNote)

            const newActivity: Activity = {
                organizationId,
                userId,
                title: `Added a behavior note for student`,
                type: "behaviour.note.added"
            }
            await tx
                .insert(recentActivity)
                .values(newActivity)
        });

        return NextResponse.json({success: true, message: "Note added successfully"});
    } catch (error: any) {
        console.error("Error adding behavior note:", error);
        return NextResponse.json({success: false, error: error.message || "Failed to add note"}, {status: 500});
    }
}
