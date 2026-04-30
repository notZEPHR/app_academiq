import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {application} from "@/drizzle/schema/application-schema";
import {student} from "@/drizzle/schema/student-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";
import {auth} from "@/lib/auth/auth";
import {eq} from "drizzle-orm";
import {Guardian, Relationship} from "@/types/utils";
import {headers} from "next/headers";
import {User} from "better-auth";
import crypto from "crypto";
import {checkUser} from "@/lib/auth/actions";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

type CreatedGuardianUser = {
    user: User;
    password?: string;
    guardian: Guardian;
}

type NewStudent = typeof student.$inferInsert;
type UpdatedApplication = Partial<typeof application.$inferInsert>;

export const POST = async (req: Request) => {
    const headersList = await headers()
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

    let newUsers: CreatedGuardianUser[] = []

    try {
        newUsers = await Promise.all(
            guardians.map(async (g: Guardian) => {
                const userInDB = await checkUser(g.email)
                if (userInDB.exists) {
                    return {
                        user: userInDB.user,
                        guardian: g
                    }
                }
                const generatedPassword = crypto.randomBytes(12).toString("base64url");
                console.log(`The generated guardian password for ${g.name} is: `, generatedPassword)
                const user = await auth.api.createUser({
                    body: {
                        email: g.email,
                        password: generatedPassword,
                        name: g.name,
                        role: "user",
                        data: {
                            gender: g.gender,
                            phone: g.phone,
                            userRole: "parent",
                            image: g.image,
                        }
                    },
                    headers: headersList
                });
                return {
                    user: user.user,
                    password: generatedPassword,
                    guardian: g
                }
            })
        )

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
                newUsers.map(async (item) => {
                    const [insertedGuardian] = await tx.insert(guardian).values({
                        userId: item.user.id,
                        nida: item.guardian.nida,
                        address: item.guardian.address,
                        zipCode: item.guardian.zipCode,
                        region: item.guardian.region,
                    })
                        .returning({id: guardian.id})

                    if (!insertedGuardian) {
                        throw new Error("Failed to insert guardian")
                    }

                    return {
                        guardianId: insertedGuardian.id,
                        relationship: item.guardian.relationship,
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

        try {
            // Send the email
        } catch (error: any) {
            console.error("Error sending email:", error);
        }

        return NextResponse.json({success: true, message: "DB updated successfully"});
    } catch (error: any) {
        console.error("Error updating DB:", error);
        if (newUsers.length > 0) {
            await Promise.all(newUsers.map(async (item) =>
                await auth.api.removeUser({
                    body: {
                        userId: item.user.id,
                    },
                    headers: headersList
                })
            ))
        }
        return NextResponse.json({success: false, error: error.message || "Failed to update DB"}, {status: 500});
    }
}
