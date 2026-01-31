import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {grades} from "@/drizzle/schema/grade-schema";
import {apiAuthentication} from "@/lib/server/api-authentication";

export const POST = async (req: NextRequest) => {
    const session = await apiAuthentication();
    if (session instanceof NextResponse) return session;

    try {
        const {gradeScale, organizationId} = await req.json();

        await db.transaction(async (tx) => {
            for (const grade of gradeScale) {
                await tx.insert(grades).values({
                    organizationId,
                    ...grade
                });
            }
        });

        return NextResponse.json({success: true}, {status: 200})
    } catch (error: any) {
        return NextResponse.json({success: false, error: error.message}, {status: 400})
    }

}