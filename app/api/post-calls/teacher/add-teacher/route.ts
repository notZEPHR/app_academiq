import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand, PutObjectCommand} from "@aws-sdk/client-s3";
import {teacher} from "@/drizzle/schema/teacher-schema";
import crypto from "crypto";
import {addTeacherSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {apiAuthentication} from "@/lib/server/api-authentication";

type NewTeacher = typeof teacher.$inferInsert
// type InvitedUser = typeof invitedUser.$inferInsert

export const POST = async (req: NextRequest) => {
    const {userId, organizationId} = await apiAuthentication();

    const formData = await req.formData()

    const name = formData.get("name")?.toString();
    const email = formData.get("email")?.toString();
    if (!email) {
        return NextResponse.json({error: "Email is required"}, {status: 400})
    }
    const gender = formData.get("gender")?.toString();
    const address = formData.get("address")?.toString();
    const zipCode = formData.get("zipCode")?.toString();
    const region = formData.get("region")?.toString() ?? "";
    const nida = formData.get("nida")?.toString();
    const phone = formData.get("phone")?.toString();
    const dateOfBirth = formData.get("dateOfBirth")?.toString();
    const departmentId = formData.get("departmentId")?.toString();
    const hireDate = formData.get("hireDate")?.toString();
    const image = formData.get("image") as File | null;
    if (image && image.size > 2 * 1024 * 1024) {
        return NextResponse.json({error: "Image too large. Max size allowed is 2MB"}, {status: 400})
    }
    const resume = formData.get("resume") as File;

    if (resume.size > 5 * 1024 * 1024) {
        return NextResponse.json({error: "Resume too large. Max size allowed is 5MB"}, {status: 400})
    }

    const rawData = {
        name,
        email,
        gender,
        address,
        zipCode,
        region,
        nida,
        phone,
        dateOfBirth,
        departmentId,
        hireDate,
        image,
        resume
    }

    const results = addTeacherSchema.safeParse(rawData);

    if (!results.success) {
        return NextResponse.json({error: z.prettifyError(results.error)}, {status: 400})
    }

    const validatedData = results.data;
    const teacherId = crypto.randomUUID()

    let imgUrl: string | null = null;
    let imgKey: string | null = null;
    let resumeKey: string | null = null;
    // let invitationId: string | undefined = undefined;
    const publicBucketName = process.env.CLOUDFLARE_IMAGES_BUCKET_NAME!;
    const privateBucketName = process.env.CLOUDFLARE_BUCKET_NAME!;

    try {
        if (image) {
            if (!validatedData.image) {
                throw new Error("Image is required")
            }
            const contentType = validatedData.image.type

            const extensionMap: Record<string, string> = {
                "image/jpeg": "jpg",
                "image/png": "png"
            }

            const extension = extensionMap[contentType];

            if (!extension) {
                throw new Error("Unsupported file type")
            }
            const newFileName = crypto.randomUUID()

            const filePath = `${organizationId}/users/teachers/images/${teacherId}/${newFileName}.${extension}`;
            const fileUrl = `${process.env.CLOUDFLARE_IMAGES_BUCKET_URL}/${filePath}`;

            const arrayBuffer = await validatedData.image.arrayBuffer()
            const buffer = Buffer.from(arrayBuffer)

            await s3.send(
                new PutObjectCommand({
                    Bucket: publicBucketName,
                    Key: filePath,
                    Body: buffer,
                    ContentType: contentType,
                    CacheControl: "public, max-age=31536000"
                })
            )
            imgUrl = fileUrl
            imgKey = filePath
        }
        if (resume) {
            if (!validatedData.resume) {
                throw new Error("Resume is required")
            }
            const contentType = validatedData.resume.type

            const extensionMap: Record<string, string> = {
                "application/pdf": "pdf",
                "application/msword": "doc",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx"
            }

            const extension = extensionMap[contentType];

            if (!extension) {
                throw new Error("Unsupported file type")
            }
            const newFileName = crypto.randomUUID()

            const filePath = `${organizationId}/users/teachers/resumes/${teacherId}/${newFileName}.${extension}`;

            const arrayBuffer = await validatedData.resume.arrayBuffer()
            const buffer = Buffer.from(arrayBuffer)

            await s3.send(
                new PutObjectCommand({
                    Bucket: privateBucketName,
                    Key: filePath,
                    Body: buffer,
                    ContentType: resume.type
                })
            )
            resumeKey = filePath
        }

        // try {
        //     const userInDB = await checkUser(validatedData.email)
        //     if (userInDB.exists) {
        //         if (!userInDB.user) {
        //             throw new Error("An error occured while getting user")
        //         }
        //         userId = userInDB.user.id;
        //     } else {
        //         const generatedPassword = crypto.randomBytes(12).toString("base64url");
        //         console.log("The generated password is:", generatedPassword)
        //
        //         const newUser = await auth.api.createUser({
        //             body: {
        //                 name: validatedData.name,
        //                 email: validatedData.email,
        //                 password: generatedPassword,
        //                 role: "user",
        //                 data: {
        //                     userRole: "teacher",
        //                     gender: validatedData.gender,
        //                     phone: normalizePhoneNumber(validatedData.phone),
        //                     image: imgUrl ?? undefined
        //                 }
        //             }
        //         })
        //
        //         userId = newUser.user.id;
        //     }
        //
        // } catch (error) {
        //     console.error(error)
        // }

        await db.transaction(async (tx) => {
            const newTeacher: NewTeacher = {
                id: teacherId,
                organizationId,
                departmentId: validatedData.departmentId,
                isDeptHead: false,
                nida: validatedData.nida.trim(),
                address: validatedData.address.trim(),
                zipCode: validatedData.zipCode,
                region: validatedData.region.trim(),
                dateOfBirth: validatedData.dateOfBirth,
                resumeKey: resumeKey,
                hiredOn: validatedData.hireDate,
                status: "inactive",
                archived: true
            }

            await tx
                .insert(teacher)
                .values(newTeacher)
                .returning({id: teacher.id})

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `added ${validatedData.name} as a teacher`,
                    type: "teacher.added"
                })
        })

        // try {
        //     // Send invitation email to the teacher
        //     const data = await auth.api.createInvitation({
        //         body: {
        //             email,
        //             role: "member",
        //             organizationId,
        //         },
        //         headers: await headers()
        //     })
        //    
        //     invitationId = data.id
        // } catch (error) {
        //     console.error(error)
        //     return NextResponse.json({
        //         success: false,
        //         error: "Failed to send invitation email. Please try again later."
        //     }, {status: 400})
        // }
        //
        // if (!invitationId) {
        //     throw new Error("Invitation ID missing")
        // }
        //
        // const newInvitedUser: InvitedUser = {
        //     organizationId,
        //     invitationId,
        //     email,
        //     userRole: role as Role,
        // }
        // await db
        //     .insert(invitedUser)
        //     .values(newInvitedUser)
        //
        // await db
        //     .insert(recentActivity)
        //     .values({
        //         organizationId,
        //         userId,
        //         title: `Email sent to ${email}`,
        //         type: "invite.sent"
        //     })

        return NextResponse.json({success: true})
    } catch (error: any) {
        const pgError = error?.cause ?? error;
        if (pgError?.code === "23505") {
            if (pgError?.constraint_name === "teacher_org_nida_unique") {
                return NextResponse.json({
                    success: false,
                    error: "NIDA number already exists"
                }, {status: 400})
            }
        }
        console.error(error)
        if (imgUrl && imgKey) {
            await s3.send(new DeleteObjectCommand({Bucket: publicBucketName, Key: imgKey}))
        }

        if (resumeKey) {
            await s3.send(new DeleteObjectCommand({Bucket: privateBucketName, Key: resumeKey}))
        }

        // if (invitationId) {
        //     await auth.api.cancelInvitation({
        //         body: {invitationId},
        //         headers: await headers()
        //     })
        // }

        return NextResponse.json({error: (error as Error).message || "Failed"}, {status: 500})
    }
}