import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {user} from "@/drizzle/schema/auth-schema";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {eq} from "drizzle-orm";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand} from "@aws-sdk/client-s3";

export const DELETE = async () => {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const Key = session.user.imageKey;

    if (!Key) {
        return NextResponse.json({error: "No file"}, {status: 400})
    }
    const bucketName = process.env.CLOUDFLARE_IMAGES_BUCKET_NAME!;

    try {
        await s3.send(
            new DeleteObjectCommand({
                Bucket: bucketName,
                Key,
            })
        )
        await db
            .update(user)
            .set({
                image: null,
                imageKey: null
            })
            .where(eq(user.id, session.user.id))

        return NextResponse.json({success: true})
    } catch (error) {
        console.error(error)
        return NextResponse.json({error: "DB update failed"}, {status: 500})
    }
}