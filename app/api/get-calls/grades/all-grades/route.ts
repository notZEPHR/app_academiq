import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {eq} from "drizzle-orm";
import {grades} from "@/drizzle/schema/grade-schema";

export const GET = async () => {
    const {organizationId} = await apiAuthentication();

    const res = await db
        .select({
            id: grades.id,
            letterGrade: grades.letterGrade,
            minScore: grades.minScore,
            maxScore: grades.maxScore,
        })
        .from(grades)
        .where(eq(grades.organizationId, organizationId))

    return NextResponse.json({success: true, res})
}