import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {and, eq, sql} from "drizzle-orm";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand, PutObjectCommand} from "@aws-sdk/client-s3";
import {user} from "@/drizzle/schema/auth-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";
import {TeacherStatus} from "@/constants/utils";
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
    const email = formData.get("email")?.toString();
    const phone = formData.get("phone")?.toString();
    const nida = formData.get("nida")?.toString();
    const address = formData.get("address")?.toString();
    const hireDate = formData.get("hireDate")?.toString();
    const departmentId = formData.get("departmentId")?.toString();
    if (!departmentId) {
        return NextResponse.json({error: "No department found"})
    }
    const subjectId = formData.getAll("subjectId") as string[];
    if (!subjectId.length) {
        return NextResponse.json({error: "No subjectId found"})
    }
    const status = formData.get("status")?.toString();
    const file = formData.get("file") as File | null
    if (file && file.size > 2 * 1024 * 1024) {
        return NextResponse.json({error: "Image too large. Max size allowed is 2MB"}, {status: 400})
    }

    const teacherRes = await db
        .select({userId: teacher.userId})
        .from(teacher)
        .where(
            and(
                eq(teacher.organizationId, organizationId),
                eq(teacher.id, id)
            )
        )

    if (!teacherRes.length) {
        return NextResponse.json({error: "Teacher not found"}, {status: 400})
    }

    const teacherId = teacherRes[0]?.userId

    if (!teacherId) {
        return NextResponse.json({error: "Teacher ID not found"}, {status: 400})
    }

    let imgUrl: string | null = null;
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

        filePath = `${organizationId}/users/teachers/images/${teacherId}/${newFileName}.${extension}`;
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
    }

    const existingTeacher = await db.query.user.findFirst({
        where: and(
            eq(user.id, teacherId),
        )
    })

    if (!existingTeacher) {
        return NextResponse.json({error: "User not found"}, {status: 400})
    }


    try {
        await db.transaction(async (tx) => {
            await tx
                .update(teacher)
                .set({
                    departmentId,
                    dateOfBirth: sql`${dateOfBirth}
                    ::date`,
                    nida,
                    address,
                    hiredOn: sql`${hireDate}
                    ::date`,
                    status: status as TeacherStatus
                })
                .where(
                    and(
                        eq(teacher.organizationId, organizationId),
                        eq(teacher.id, id)
                    )
                )

            await tx
                .delete(teacherSubject)
                .where(eq(teacherSubject.teacherId, id))

            if (subjectId.length > 0) {
                await tx.insert(teacherSubject).values(
                    subjectId.map(subId => ({
                        teacherId: id,
                        subjectId: subId
                    }))
                )
            }

            await tx
                .update(user)
                .set({
                    name,
                    email,
                    gender,
                    phone,
                    ...(imgUrl !== null && {image: imgUrl}),
                })
                .where(eq(user.id, teacherId))

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Updated teacher data for ${name}`,
                    type: "updated.teacher.data"
                })
        })

        if (imgUrl && existingTeacher?.image) {
            const oldKey = existingTeacher.image.replace(`${process.env.CLOUDFLARE_IMAGES_BUCKET_URL}/`, "");
            await s3.send(
                new DeleteObjectCommand({
                    Bucket: bucketName,
                    Key: oldKey
                })
            )
        }

        return NextResponse.json({success: true})
    } catch (error) {
        console.error(error)
        if (imgUrl && bucketName && filePath) {
            await s3.send(new DeleteObjectCommand({Bucket: bucketName, Key: filePath}))
        }
        return NextResponse.json({error: "Failed to update teacher"}, {status: 500})
    }
}