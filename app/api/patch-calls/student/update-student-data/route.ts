import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {and, eq, sql} from "drizzle-orm";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand, PutObjectCommand} from "@aws-sdk/client-s3";
import {student} from "@/drizzle/schema/student-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {Gender, Status} from "@/types/utils";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

export const PATCH = async (req: NextRequest) => {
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

    const userId = session.user.id;

    const formData = await req.formData()

    const id = formData.get("id")?.toString();
    if (!id) {
        return NextResponse.json({error: "No student ID found"})
    }
    const name = formData.get("name")?.toString();
    const gender = formData.get("gender")?.toString();
    const dateOfBirth = formData.get("dateOfBirth")?.toString();
    const admissionNumber = formData.get("admissionNumber")?.toString();
    const enrollmentDate = formData.get("enrollmentDate")?.toString();
    const status = formData.get("status")?.toString();
    const studentClass = formData.get("studentClass")?.toString();
    if (!studentClass) {
        return NextResponse.json({error: "No class found"})
    }
    const file = formData.get("file") as File | null
    if (file && file.size > 2 * 1024 * 1024) {
        return NextResponse.json({error: "Image too large. Max size allowed is 2MB"}, {status: 400})
    }

    const classRes = await db
        .select({id: classes.id})
        .from(classes)
        .where(
            and(
                eq(classes.organizationId, organizationId),
                eq(classes.name, studentClass)
            )
        )

    if (!classRes.length) {
        return NextResponse.json({error: "Class not found"}, {status: 400})
    }

    const classId = classRes[0]?.id

    let imgUrl: string | null = null;
    let imgPath: string | null = null;
    let filePath: string | null = null;
    let bucketName: string = "";

    if (file) {
        const contentType = file.type

        const extensionMap: Record<string, string> = {
            "image/jpeg": "jpg",
            "image/png": "png"
        }

        const extension = extensionMap[contentType];

        if (!extension) {
            return NextResponse.json({error: "Unsupported file type"}, {status: 400})
        }
        const newFileName = crypto.randomUUID()

        filePath = `${organizationId}/users/students/images/${admissionNumber}/${newFileName}.${extension}`;
        const fileUrl = `${process.env.CLOUDFLARE_IMAGES_BUCKET_URL}/${filePath}`;

        bucketName = process.env.CLOUDFLARE_IMAGES_BUCKET_NAME!;
        const arrayBuffer = await file.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        await s3.send(
            new PutObjectCommand({
                Bucket: bucketName,
                Key: filePath,
                Body: buffer
            })
        )
        imgUrl = fileUrl
        imgPath = filePath
    }

    const existingStudent = await db.query.student.findFirst({
        where: and(
            eq(student.id, id),
        )
    })


    if (!existingStudent) {
        return NextResponse.json({error: "User not found"}, {status: 400})
    }

    try {
        await db.transaction(async (tx) => {
            await db
                .update(student)
                .set({
                    name,
                    gender: gender as Gender,
                    dateOfBirth: sql`${dateOfBirth}
                    ::date`,
                    admissionNumber,
                    enrollmentDate: sql`${enrollmentDate}
                    ::timestamp`,
                    status: status as Status,
                    classId,
                    photo: imgUrl ?? undefined,
                    photoKey: imgPath ?? undefined
                })
                .where(eq(student.id, id))

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Updated student data for ${name}`,
                    type: "updated.student.data"
                })
        })

        if (imgUrl && existingStudent?.photoKey) {
            await s3.send(
                new DeleteObjectCommand({
                    Bucket: bucketName,
                    Key: existingStudent.photoKey
                })
            )
        }

        return NextResponse.json({success: true})
    } catch (error) {
        console.error(error)
        if (imgUrl && bucketName && filePath) {
            await s3.send(new DeleteObjectCommand({Bucket: bucketName, Key: filePath}))
        }
        return NextResponse.json({error: "File upload failed"}, {status: 500})
    }
}