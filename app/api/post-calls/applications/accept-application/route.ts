import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {application} from "@/drizzle/schema/application-schema";
import {student} from "@/drizzle/schema/student-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";
import {eq} from "drizzle-orm";
import {Guardian, Relationship} from "@/types/utils";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {invitedUser} from "@/drizzle/schema/invited-user-schema";

type NewStudent = typeof student.$inferInsert;
type UpdatedApplication = Partial<typeof application.$inferInsert>;
type NewGuardian = typeof guardian.$inferInsert;
type InvitedUser = typeof invitedUser.$inferInsert

export const POST = async (req: Request) => {
    const {userId, organizationId} = await apiAuthentication();

    const body = await req.json()

    const {
        id,
        name,
        dateOfBirth,
        gender,
        photo,
        address,
        city,
        zipCode,
        applicationNumber,
        assignedClassId,
        guardians,
    } = body

    try {
        await db.transaction(async (tx) => {
            // Insert to student table
            const newStudent: NewStudent = {
                organizationId,
                classId: assignedClassId,
                name,
                dateOfBirth,
                gender,
                image: photo,
                address,
                city,
                zipCode,
                admissionNumber: applicationNumber,
                status: "active",
            }
            const [newStudentRes] = await tx
                .insert(student)
                .values(newStudent)
                .returning({id: student.id})


            if (!newStudentRes) {
                throw new Error("Failed to create student")
            }
            const studentId = newStudentRes.id;

            // Update the application table
            const updatedApplication: UpdatedApplication = {
                status: "accepted",
                studentId,
                reviewedBy: userId,
                reviewedOn: new Date(),
            }
            await tx
                .update(application)
                .set(updatedApplication)
                .where(eq(application.id, id))

            // Insert the guardians in the guardian table and user table
            const guardianRecords = await Promise.all(
                guardians.map(async (g: Guardian) => {
                    const newGuardian: NewGuardian = {
                        nida: g.nida,
                        address: g.address,
                        zipCode: g.zipCode,
                        region: g.region,
                    }

                    const [insertedGuardian] = await tx
                        .insert(guardian)
                        .values(newGuardian)
                        .returning({id: guardian.id})

                    if (!insertedGuardian) {
                        throw new Error("Failed to insert guardian")
                    }

                    return {
                        guardianId: insertedGuardian.id,
                        relationship: g.relationship,
                    }
                }))

            await Promise.all(
                guardianRecords.map((g) =>
                    tx.insert(guardianStudent).values({
                        guardianId: g.guardianId,
                        studentId,
                        relationship: g.relationship as Relationship,
                    })
                )
            )

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Accepted ${name}'s application`,
                    type: "application.accepted"
                })
        });

        const failedInvitations: string[] = []
        const invitationResults = await Promise.allSettled(
            (guardians as Guardian[]).map(async (g) => {
                const data = await auth.api.createInvitation({
                    body: {
                        email: g.email,
                        role: "member",
                        organizationId,
                    },
                    headers: await headers()
                })

                const invitationId = data.id

                if (!invitationId) {
                    throw new Error("Invitation ID missing")
                }

                const newInvitedUser: InvitedUser = {
                    organizationId,
                    invitationId,
                    email: g.email,
                    userRole: "parent",
                }
                await db
                    .insert(invitedUser)
                    .values(newInvitedUser)

                return g.email;
            })
        )

        invitationResults.forEach((r, i) => {
            if (r.status === "rejected") {
                failedInvitations.push((guardians)[i].email);
            }
        });

        if (failedInvitations.length > 0) {
            return NextResponse.json({
                success: true,
                warning: "Student added, but some invitations failed",
                failedInvitations
            })
        }

        return NextResponse.json({success: true})
    } catch (error: any) {
        console.error("Error updating DB:", error);

        return NextResponse.json({success: false, error: error.message || "Failed to process request"}, {status: 500});
    }
}
