import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {user} from "@/drizzle/schema/auth-schema";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {eq} from "drizzle-orm";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand, PutObjectCommand} from "@aws-sdk/client-s3";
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

    // const file: File = await req.json()
    const formData = await req.formData()
    const file = formData.get("file") as File

    if (!file) {
        return NextResponse.json({error: "No file"}, {status: 400})
    }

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


    const filePath = `${organizationId}/users/${session.user.id}/avatar/${newFileName}.${extension}`;
    const fileUrl = `${process.env.CLOUDFLARE_IMAGES_BUCKET_URL}/${filePath}`;

    const bucketName = process.env.CLOUDFLARE_IMAGES_BUCKET_NAME!;
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    try {
        const existingUser = await db.query.user.findFirst({
            where: eq(user.id, session.user.id)
        })

        const oldImageUrl = existingUser?.image ?? null;

        await s3.send(
            new PutObjectCommand({
                Bucket: bucketName,
                Key: filePath,
                Body: buffer
            })
        )
        await db.transaction(async (tx) => {
            await tx
                .update(user)
                .set({
                    image: fileUrl,
                })
                .where(eq(user.id, session.user.id))

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Updated user image`,
                    type: "updated.user.image"
                })
        })

        if (oldImageUrl) {
            const oldKey = oldImageUrl.replace(`${process.env.CLOUDFLARE_IMAGES_BUCKET_URL}/`, "");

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
        await s3.send(new DeleteObjectCommand({Bucket: bucketName, Key: filePath}))
        return NextResponse.json({error: "DB update failed"}, {status: 500})
    }
}