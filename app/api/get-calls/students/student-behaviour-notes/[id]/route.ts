import {db} from "@/drizzle";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {and, desc, eq} from "drizzle-orm";
import {behaviourNote} from "@/drizzle/schema/behaviour-note-schema";


export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const {id: studentId} = await params;

    if (!studentId) {
        throw new Error("Student ID not found")
    }

    const res = await db
        .select({
            id: behaviourNote.id,
            date: behaviourNote.date,
            type: behaviourNote.type,
            note: behaviourNote.note,
        })
        .from(behaviourNote)
        .where(
            and(
                eq(behaviourNote.organizationId, organizationId),
                eq(behaviourNote.studentId, studentId)
            )
        )
        .orderBy(desc(behaviourNote.date))
        .limit(5)

    return NextResponse.json(res)
}