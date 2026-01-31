import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {grades} from "@/drizzle/schema/grade-schema";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

export const POST = async (req: NextRequest) => {
    const session = await apiAuthentication();
    if (session instanceof NextResponse) return session;

    const userId = session.user.id

    try {
        const {gradeScale, organizationId} = await req.json();

        if (!Array.isArray(gradeScale) || gradeScale.length === 0) {
            return NextResponse.json(
                {success: false, error: "Invalid grade scale"},
                {status: 400}
            );
        }

        await db.transaction(async (tx) => {
            for (const grade of gradeScale) {
                await tx.insert(grades).values({
                    organizationId,
                    ...grade
                });
            }

            await tx.insert(recentActivity).values({
                organizationId,
                userId,
                title: "Created an organization",
                type: "organization.created"
            })
        });

        return NextResponse.json({success: true}, {status: 200})
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            {success: false, error: "Failed to add grades"},
            {status: 400}
        );
    }

}