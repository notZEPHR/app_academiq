import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {timetable} from "@/drizzle/schema/timetable-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {and, eq} from "drizzle-orm";
import {days} from "@/constants/utils";

type NewTimetable = typeof timetable.$inferInsert;
type RecentActivity = typeof recentActivity.$inferInsert;

type TimetableRow = {
    id: string;
    periodId: string;
    monday?: string;
    tuesday?: string;
    wednesday?: string;
    thursday?: string;
    friday?: string;
}

export const PATCH = async (req: Request) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const userId = session.session.userId

    const body = await req.json()
    const {classId, timetable: timetableData} = body

    if (!classId || !timetableData) {
        return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            await tx
                .delete(timetable)
                .where(
                    and(
                        eq(timetable.classId, classId),
                        eq(timetable.organizationId, organizationId)
                    )
                )

            const [classRes] = await tx
                .select({name: classes.name})
                .from(classes)
                .where(
                    and(
                        eq(classes.id, classId),
                        eq(classes.organizationId, organizationId)
                    )
                )

            if (!classRes) {
                throw new Error("Class not found");
            }
            const className = classRes.name;

            const rows: NewTimetable[] = timetableData.flatMap((row: TimetableRow) =>
                days.flatMap((day) => {
                    const subjectId = row[day as keyof TimetableRow];

                    if (!subjectId) return []

                    return {
                        organizationId,
                        classId,
                        periodId: row.periodId,
                        day,
                        subjectId
                    }
                })
            )

            if (!rows.length) {
                throw new Error("No rows to insert");
            }

            await tx
                .insert(timetable)
                .values(rows)


            const newActivity: RecentActivity = {
                organizationId,
                userId,
                title: `Updated timetable for ${className}`,
                type: "class.timetable.updated"
            }
            await tx.insert(recentActivity).values(newActivity)
        });

        return NextResponse.json({success: true, message: `Timetable updated successfully`});
    } catch (error: any) {
        console.error(error);
        if (error.message === "No rows to insert") {
            return NextResponse.json({success: false, error: error.message}, {status: 500});
        }
        return NextResponse.json({success: false, error: "Failed to update class timetable"}, {status: 500});
    }
}
