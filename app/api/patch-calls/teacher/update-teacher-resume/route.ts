import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {and, eq} from "drizzle-orm";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand, PutObjectCommand} from "@aws-sdk/client-s3";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {user} from "@/drizzle/schema/auth-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

export const PATCH = async (req: NextRequest) => {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const userId = session.user.id;

    const organizationId = session.session.activeOrganizationId;
    if (!organizationId) {
        return NextResponse.json({error: "Organization doesn't exist"}, {status: 400})
    }


    const formData = await req.formData()

    const id = formData.get("id")?.toString();
    if (!id) {
        return NextResponse.json({error: "No teacher ID found"}, {status: 400})
    }

    const resume = formData.get("resume") as File;
    if (!resume) {
        return NextResponse.json({error: "Resume is required"}, {status: 400})
    }

    if (!resume.name.endsWith(".pdf") && !resume.name.endsWith(".doc") && !resume.name.endsWith(".docx")) {
        return NextResponse.json({error: "Invalid file type"}, {status: 400})
    }

    if (resume.size > 5 * 1024 * 1024) {
        return NextResponse.json({error: "Resume too large. Max size allowed is 5MB"}, {status: 400})
    }

    const teacherRes = await db
        .select({id: teacher.userId})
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

    const teacherId = teacherRes[0]?.id
    if (!teacherId) {
        return NextResponse.json({error: "Teacher ID not found"}, {status: 400})
    }

    const userRes = await db
        .select({name: user.name})
        .from(user)
        .where(eq(user.id, teacherId))

    if (!userRes.length) {
        return NextResponse.json({error: "Teacher not found"}, {status: 400})
    }

    const name = userRes[0]?.name

    let resumeKey: string | null = null;
    const privateBucketName = process.env.CLOUDFLARE_BUCKET_NAME!;

    try {
        const contentType = resume.type

        const extensionMap: Record<string, string> = {
            "application/pdf": "pdf",
            "application/msword": "doc",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx"
        }

        const extension = extensionMap[contentType];

        if (!extension) {
            return NextResponse.json({error: "Unsupported file type"}, {status: 400})
        }
        const newFileName = crypto.randomUUID()

        const filePath = `${organizationId}/users/teachers/resumes/${teacherId}/${newFileName}.${extension}`;

        const arrayBuffer = await resume.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        const existingTeacher = await db.query.teacher.findFirst({
            where: and(
                eq(teacher.id, id),
                eq(teacher.organizationId, organizationId)
            )
        })

        await s3.send(
            new PutObjectCommand({
                Bucket: privateBucketName,
                Key: filePath,
                Body: buffer,
                ContentType: resume.type
            })
        )
        resumeKey = filePath

        await db.transaction(async (tx) => {
            await tx
                .update(teacher)
                .set({
                    resumeKey: resumeKey,
                })
                .where(
                    and(
                        eq(teacher.id, id),
                        eq(teacher.organizationId, organizationId)
                    )
                )

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Updated resume for ${name}`,
                    type: "updated.teacher.resume"
                })
        })

        if (existingTeacher?.resumeKey) {
            await s3.send(
                new DeleteObjectCommand({
                    Bucket: privateBucketName,
                    Key: existingTeacher.resumeKey
                })
            )
        }
        return NextResponse.json({success: true})
    } catch (error) {
        if (resumeKey) {
            console.error(error)
            await s3.send(new DeleteObjectCommand({Bucket: privateBucketName, Key: resumeKey}))
        }

        return NextResponse.json({error: (error as Error).message || "Failed"}, {status: 500})
    }
}