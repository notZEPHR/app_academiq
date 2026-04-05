import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {eq} from "drizzle-orm";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand} from "@aws-sdk/client-s3";
import {student} from "@/drizzle/schema/student-schema";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

export const DELETE = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();

    if (!session?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const userId = session.session.userId;

    const {id} = await params;

    if (!id) {
        return NextResponse.json({error: "No student ID"}, {status: 400})
    }

    const res = await db
        .select({
            name: student.name,
            photoKey: student.photoKey
        })
        .from(student)
        .where(eq(student.id, id))

    const name = res[0]?.name;
    const Key = res[0]?.photoKey;

    if (!name) {
        return NextResponse.json({error: "Student not found"})
    }

    if (!Key) {
        return NextResponse.json({success: true})
    }

    const bucketName = process.env.CLOUDFLARE_IMAGES_BUCKET_NAME!;

    try {
        await db.transaction(async (tx) => {
            await tx
                .update(student)
                .set({
                    photo: null,
                    photoKey: null
                })
                .where(eq(student.id, id))

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Removed ${name} image`,
                    type: "student.image.removed"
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