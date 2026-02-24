import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand, PutObjectCommand} from "@aws-sdk/client-s3";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {teacherSubject} from "@/drizzle/schema/teacher-subject-schema";

export const POST = async (req: NextRequest) => {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const userName = session.user.name.toLowerCase().split(" ").join("_");

    const organizationId = session.session.activeOrganizationId;
    if (!organizationId) {
        return NextResponse.json({error: "Organization doesn't exist"}, {status: 400})
    }

    const formData = await req.formData()

    const teacherName = formData.get("name")?.toString();
    if (!teacherName?.trim()) {
        return NextResponse.json({error: "Name is required"}, {status: 400})
    }

    const email = formData.get("email")?.toString();
    if (!email?.trim()) {
        return NextResponse.json({error: "Email is required"}, {status: 400})
    }

    const gender = formData.get("gender")?.toString();
    if (!gender?.trim()) {
        return NextResponse.json({error: "Gender is required"}, {status: 400})
    }
    const address = formData.get("address")?.toString();
    if (!address?.trim()) {
        return NextResponse.json({error: "Address is required"}, {status: 400})
    }
    const zipCode = formData.get("zipCode")?.toString();
    if (!zipCode?.trim()) {
        return NextResponse.json({error: "ZipCode is required"}, {status: 400})
    }
    const region = formData.get("region")?.toString() ?? "";

    const nida = formData.get("nida")?.toString();
    if (!nida?.trim()) {
        return NextResponse.json({error: "Nida is required"}, {status: 400})
    }

    const phone = formData.get("phone")?.toString();
    if (!phone?.trim()) {
        return NextResponse.json({error: "Phone number is required"}, {status: 400})
    }
    const dateOfBirth = formData.get("dateOfBirth")?.toString();
    if (!dateOfBirth?.trim()) {
        return NextResponse.json({error: "Date of Birth is required"}, {status: 400})
    }

    const departmentId = formData.get("departmentId")?.toString();
    if (!departmentId?.trim()) {
        return NextResponse.json({error: "Department ID is required"}, {status: 400})
    }


    const subjectId = formData.getAll("subjectId") as string[];
    if (!subjectId.length) {
        return NextResponse.json({error: "Subject ID is required"}, {status: 400})
    }
    const hiredOn = formData.get("hireDate")?.toString();
    if (!hiredOn?.trim()) {
        return NextResponse.json({error: "Hire date is required"}, {status: 400})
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

    const image = formData.get("image") as File | null;
    if (image && image.size > 2 * 1024 * 1024) {
        return NextResponse.json({error: "Image too large. Max size allowed is 2MB"}, {status: 400})
    }

    let userId: string | null = null;
    let imgUrl: string | null = null;
    let imgKey: string | null = null;
    let resumeKey: string | null = null;
    const publicBucketName = process.env.CLOUDFLARE_IMAGES_BUCKET_NAME!;
    const privateBucketName = process.env.CLOUDFLARE_BUCKET_NAME!;

    try {
        if (image) {
            const contentType = image.type

            const extensionMap: Record<string, string> = {
                "image/jpeg": "jpg",
                "image/png": "png"
            }

            const extension = extensionMap[contentType];

            if (!extension) {
                throw new Error("Unsupported file type")
            }
            const newFileName = crypto.randomUUID()

            const filePath = `${organizationId}/users/teachers/images/${teacherName}/${newFileName}.${extension}`;
            const fileUrl = `${process.env.CLOUDFLARE_IMAGES_BUCKET_URL}/${filePath}`;

            const arrayBuffer = await image.arrayBuffer()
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
        }
        if (resume) {
            const contentType = resume.type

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

            const filePath = `${organizationId}/users/teachers/resumes/${teacherName}/${newFileName}.${extension}`;

            const arrayBuffer = await resume.arrayBuffer()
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

        const generatedPassword = crypto.randomUUID().slice(0, 10);

        const newUser = await auth.api.createUser({
            body: {
                name: teacherName,
                email,
                password: generatedPassword,
                role: "user",
                data: {
                    userRole: "teacher",
                    phone,
                    image: imgUrl ?? undefined
                }
            }
        })

        userId = newUser.user.id;

        await db.transaction(async (tx) => {
            type NewTeacher = typeof teacher.$inferInsert

            if (!userId) {
                throw new Error("Failed to create user")
            }

            const newTeacher: NewTeacher = {
                userId,
                organizationId,
                departmentId,
                isDeptHead: false,
                nida: nida.trim(),
                address: address.trim(),
                zipCode: zipCode.trim(),
                region: region.trim(),
                dateOfBirth,
                resumeKey: resumeKey,
                hiredOn,
                status: "active"
            }

            const teacherRes = await tx
                .insert(teacher)
                .values(newTeacher)
                .returning({id: teacher.id})

            const teacherId = teacherRes[0]?.id;

            if (!teacherId) {
                throw new Error("Failed to insert teacher")
            }

            await tx.insert(teacherSubject).values(
                subjectId.map((id) => ({teacherId, subjectId: id}))
            )

        })

        return NextResponse.json({success: true, generatedPassword})
    } catch (error) {
        console.error(error)

        if (imgUrl && imgKey) {
            await s3.send(new DeleteObjectCommand({Bucket: publicBucketName, Key: imgKey}))
        }

        if (resumeKey) {
            await s3.send(new DeleteObjectCommand({Bucket: privateBucketName, Key: resumeKey}))
        }

        if (userId) {
            await auth.api.removeUser({
                body: {
                    userId
                },
                headers: await headers()
            })
        }

        return NextResponse.json({error: (error as Error).message || "Failed"}, {status: 500})
    }
}