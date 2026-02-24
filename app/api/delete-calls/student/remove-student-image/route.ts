import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {eq} from "drizzle-orm";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand} from "@aws-sdk/client-s3";
import {student} from "@/drizzle/schema/student-schema";
import {apiAuthentication} from "@/lib/server/api-authentication";

export const DELETE = async (req: NextRequest) => {
    const session = await apiAuthentication();

    if (!session?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const {id} = await req.json();

    if (!id) {
        return NextResponse.json({error: "No student ID"}, {status: 400})
    }

    const res = await db
        .select({photoKey: student.photoKey})
        .from(student)
        .where(eq(student.id, id))

    const Key = res[0].photoKey;

    if (!Key) {
        return NextResponse.json({success: true})
    }

    const bucketName = process.env.CLOUDFLARE_IMAGES_BUCKET_NAME!;

    try {
        await db
            .update(student)
            .set({
                photo: null,
                photoKey: null
            })
            .where(eq(student.id, id))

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