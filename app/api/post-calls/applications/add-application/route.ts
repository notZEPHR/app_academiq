import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand, PutObjectCommand} from "@aws-sdk/client-s3";
import crypto from "crypto";
import {application} from "@/drizzle/schema/application-schema";
import {applicationGuardian} from "@/drizzle/schema/application-guardian-schema";
import {addApplicationSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {ApplicationGuardian} from "@/types/utils";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {normalizePhoneNumber} from "@/lib/utils";

export const POST = async (req: NextRequest) => {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const organizationId = session.session.activeOrganizationId;
    if (!organizationId) {
        return NextResponse.json({error: "Organization doesn't exist"}, {status: 400})
    }

    const formData = await req.formData()

    const applicationNumber = formData.get("applicationNumber")?.toString();
    const name = formData.get("name")?.toString();
    const gender = formData.get("gender")?.toString();
    const dateOfBirth = formData.get("dateOfBirth")?.toString();
    const address = formData.get("address")?.toString();
    const region = formData.get("region")?.toString() ?? "";
    const zipCode = formData.get("zipCode")?.toString();
    const departmentId = formData.get("departmentId")?.toString();
    const classId = formData.get("classId")?.toString();
    const image = formData.get("image") as File;
    if (image && image.size > 2 * 1024 * 1024) {
        return NextResponse.json({error: "Image too large. Max size allowed is 2MB"}, {status: 400})
    }

    let guardians: ApplicationGuardian[] = []

    const guardiansRaw = formData.get("guardians")

    if (guardiansRaw) {
        try {
            guardians = JSON.parse(guardiansRaw.toString())

            if (!Array.isArray(guardians) || guardians.length !== 2) {
                throw new Error("Must have atleast 2 guardians")
            }
        } catch (error) {
            console.error("Error parsing guardians:", error)
            return NextResponse.json({error: "Invalid guardians format"}, {status: 400})
        }
    }


    const rawData = {
        applicationNumber,
        name,
        gender,
        dateOfBirth,
        image,
        address,
        region,
        zipCode,
        departmentId,
        classId,
        guardians
    }

    const results = addApplicationSchema.safeParse(rawData)

    if (!results.success) {
        return NextResponse.json({error: z.prettifyError(results.error)}, {status: 400})
    }

    const validatedData = results.data;


    const publicBucketName = process.env.CLOUDFLARE_IMAGES_BUCKET_NAME!;

    let imgUrl: string | null = null;
    let imgKey: string | null = null;

    try {
        try {
            // Upload student image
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

            const filePath = `${organizationId}/users/students/images/${applicationNumber}/${newFileName}.${extension}`;
            const fileUrl = `${process.env.CLOUDFLARE_IMAGES_BUCKET_URL}/${filePath}`;

            const arrayBuffer = await validatedData.image.arrayBuffer()
            const buffer = Buffer.from(arrayBuffer)

            await s3.send(
                new PutObjectCommand({
                    Bucket: publicBucketName,
                    Key: filePath,
                    Body: buffer
                })
            )
            imgUrl = fileUrl
            imgKey = filePath
        } catch (error) {
            console.error(error)
            throw new Error("Failed to upload image")
        }

        // Insert application into database
        await db.transaction(async (tx) => {
            type NewApplication = typeof application.$inferInsert
            type NewApplicationGuardian = typeof applicationGuardian.$inferInsert

            const newApplication: NewApplication = {
                organizationId,
                applicationNumber: validatedData.applicationNumber,
                name: validatedData.name,
                dateOfBirth: validatedData.dateOfBirth,
                gender: validatedData.gender,
                photo: imgUrl,
                address: validatedData.address,
                region: validatedData.region,
                zipCode: validatedData.zipCode,
                department: validatedData.departmentId,
                assignedClass: validatedData.classId,
            }

            const [newApplicationRes] = await tx
                .insert(application)
                .values(newApplication)
                .returning({id: application.id})

            const applicationId = newApplicationRes?.id;
            if (!applicationId) {
                throw new Error("Failed to insert application")
            }

            for (const g of validatedData.guardians) {
                const newApplicationGuardian: NewApplicationGuardian = {
                    applicationId,
                    name: g.name,
                    email: g.email,
                    gender: g.gender,
                    phone: normalizePhoneNumber(g.phone),
                    nida: g.nida,
                    address: g.address,
                    region: g.region,
                    zipCode: g.zipCode,
                    relationship: g.relationship,
                }

                await tx
                    .insert(applicationGuardian)
                    .values(newApplicationGuardian)

                await tx
                    .insert(recentActivity)
                    .values({
                        organizationId,
                        userId: session.user.id,
                        title: `Added ${name}'s application`,
                        type: "application.added"
                    })
            }
        })

        return NextResponse.json({success: true})
    } catch (error: any) {
        const pgError = error.cause ?? error
        if (pgError.code === "23505") {
            return NextResponse.json({success: false, error: "Application number already exists"}, {status: 400})
        }
        console.error(error)

        if (imgUrl && imgKey) {
            await s3.send(new DeleteObjectCommand({Bucket: publicBucketName, Key: imgKey}))
        }

        return NextResponse.json({error: (error as Error).message || "Failed"}, {status: 500})
    }
}


