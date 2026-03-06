import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {user} from "@/drizzle/schema/auth-schema";
import {eq} from "drizzle-orm";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand} from "@aws-sdk/client-s3";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

export const DELETE = async () => {
    const session = await apiAuthentication();

    if (!session?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const fileUrl = session.user.image;

    if (!fileUrl) {
        return NextResponse.json({error: "No file"}, {status: 400})
    }
    const bucketName = process.env.CLOUDFLARE_IMAGES_BUCKET_NAME!;
    const bucketUrl = process.env.CLOUDFLARE_IMAGES_BUCKET_URL!;

    const Key = fileUrl.replace(`${bucketUrl}/`, "")

    try {
        await db.transaction(async (tx) => {
            await tx
                .update(user)
                .set({
                    image: null,
                })
                .where(eq(user.id, session.user.id))

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId: session.user.id,
                    title: `Changed profile image`,
                    type: "user.image.changed"
                })
        })

        try {
            await s3.send(
                new DeleteObjectCommand({
                    Bucket: bucketName,
                    Key,
                })
            )
        } catch (error) {
            console.error(error)
        }

        return NextResponse.json({success: true})
    } catch (error) {
        console.error(error)
        return NextResponse.json({error: "DB update failed"}, {status: 500})
    }
}