import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {grades} from "@/drizzle/schema/grade-schema";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {member} from "@/drizzle/schema/auth-schema";
import {and, eq} from "drizzle-orm";

type updatedMember = Partial<typeof member.$inferInsert>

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

        const sortedGrades = [...gradeScale].sort((a, b) => b.maxScore - a.maxScore);
        await db.transaction(async (tx) => {
            for (let i = 0; i < sortedGrades.length; i++) {
                const grade = sortedGrades[i];
                const points = sortedGrades.length - i;

                await tx.insert(grades).values({
                    organizationId,
                    letterGrade: grade.letterGrade,
                    minScore: grade.minScore,
                    maxScore: grade.maxScore,
                    points,
                });
            }

            const updatedMember: updatedMember = {
                userRole: "admin",
            }
            await tx
                .update(member)
                .set(updatedMember)
                .where(
                    and(
                        eq(member.organizationId, organizationId),
                        eq(member.userId, userId)
                    )
                )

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