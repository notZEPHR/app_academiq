import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {grades} from "@/drizzle/schema/grade-schema";

export const POST = async (req: NextRequest) => {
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