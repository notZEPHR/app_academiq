import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {addAssignmentSchema} from "@/lib/formSchemas";
import {assignment} from "@/drizzle/schema/assignment-schema";
import {classAssignment} from "@/drizzle/schema/class-assignment-schema";
import {notification} from "@/drizzle/schema/notification-schema";
import {member, organization, user} from "@/drizzle/schema/auth-schema";
import {and, eq, inArray} from "drizzle-orm";
import {student} from "@/drizzle/schema/student-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";
import {userNotification} from "@/drizzle/schema/user-notification-schema";
import {capitalizeFirstLetter} from "@/lib/utils";

type NewAssignment = typeof assignment.$inferInsert;
type NewClassAssignment = typeof classAssignment.$inferInsert;
type NewNotification = typeof notification.$inferInsert;
type NewUserNotification = typeof userNotification.$inferInsert;

export const POST = async (req: Request) => {
    const {userId, organizationId} = await apiAuthentication();

    const body = await req.json()

    const parsed = addAssignmentSchema.safeParse(body)

    if (!parsed.success) {
        return NextResponse.json({success: false, error: "Invalid parameters"}, {status: 400})
    }

    const {name, classes, deadlineDate, description} = parsed.data

    try {
        await db.transaction(async (tx) => {
            const [orgRes] = await tx
                .select({name: organization.name})
                .from(organization)
                .where(eq(organization.id, organizationId))

            if (!orgRes) {
                throw new Error("Organization not found")
            }
            const orgName = orgRes.name
            // Insert into assignments table
            const newAssignment: NewAssignment = {
                name,
                organizationId,
                deadlineDate: new Date(deadlineDate),
                description: description ? description : "",
                createdBy: userId,
            }

            const [assignmentRes] = await tx
                .insert(assignment)
                .values(newAssignment)
                .returning({id: assignment.id})

            if (!assignmentRes) {
                throw new Error("Failed to insert assignment")
            }
            const assignmentId = assignmentRes.id;


            const newClassAssignment: NewClassAssignment[] = classes.map((classId) => ({
                assignmentId,
                classId,
            }))

            await tx
                .insert(classAssignment)
                .values(newClassAssignment);

            const newNotification: NewNotification = {
                organizationId,
                type: "announcement",
                title: "New Assignment",
                description: "There is a new assignment for your child",
                href: "/assignments",
            }
            const [notificationRes] = await tx
                .insert(notification)
                .values(newNotification)
                .returning({id: notification.id})

            if (!notificationRes) {
                throw new Error("Failed to insert notification")
            }
            const notificationId = notificationRes.id

            const recipients = await tx
                .selectDistinct({
                    id: user.id,
                    phone: user.phone
                })
                .from(student)
                .innerJoin(guardianStudent, eq(guardianStudent.studentId, student.id))
                .innerJoin(guardian, eq(guardian.id, guardianStudent.guardianId))
                .innerJoin(user, eq(user.id, guardian.userId))
                .innerJoin(member, eq(member.userId, user.id))
                .where(
                    and(
                        eq(member.organizationId, organizationId),
                        inArray(student.classId, classes)
                    )
                )

            const newUserNotification: NewUserNotification[] = recipients.map((recipient) => ({
                notificationId,
                userId: recipient.id,
            }))

            if (newUserNotification.length > 0) {
                await tx
                    .insert(userNotification)
                    .values(newUserNotification)
            }

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Added assignments`,
                    type: "assignments.added"
                })


            const payload = {
                source_addr: process.env.CODE_AFRICA_SENDER_NAME,
                message: `There is a new assignment from ${capitalizeFirstLetter(orgName)}. Please log in to your account to view the assignment.`,
                encoding: 0,
                recipients: recipients.map((user, index) => ({
                    recipient_id: index + 1,
                    dest_addr: user.phone,
                }))
            }

            await fetch(process.env.CODE_AFRICA_SEND_URL!, {
                method: "POST",
                headers: {
                    Authorization: `Basic ${Buffer.from(
                        `${process.env.CODE_AFRICA_API_KEY}:${process.env.CODE_AFRICA_SECRET_KEY}`
                    ).toString("base64")}`,
                    'content-type': 'application/json'
                },
                body: JSON.stringify(payload),
            })


        });

        return NextResponse.json({success: true, message: "Assignments added successfully"});
    } catch (error: any) {
        console.error("Error adding assignments:", error);
        return NextResponse.json({success: false, error: error.message || "Failed to add assignments"}, {status: 500});
    }
}
