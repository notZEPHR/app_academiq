import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {eq} from "drizzle-orm";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {exam} from "@/drizzle/schema/exam-schema";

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

    const {id, name} = body

    if (!id) {
        return NextResponse.json({success: false, error: "Exam ID not found"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            await tx
                .update(exam)
                .set({
                    status: "postponed"
                })
                .where(eq(exam.id, id))

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `postponed ${name}`,
                    type: "exam.postponed"
                })
        })


        return NextResponse.json({success: true, message: "Exam postponed"});
    } catch (error: any) {
        console.error("Error postponing exam:", error);
        return NextResponse.json({success: false, error: error.message || "Failed to postpone exam"}, {status: 500});
    }
}
