import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand} from "@aws-sdk/client-s3";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {user} from "@/drizzle/schema/auth-schema";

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
        return NextResponse.json({error: "No teacher ID"}, {status: 400})
    }

    const teacherData = await db
        .select({id: teacher.userId})
        .from(teacher)
        .where(
            and(
                eq(teacher.organizationId, organizationId),
                eq(teacher.id, id)
            )
        )

    if (!teacherData.length) {
        return NextResponse.json({error: "Teacher not found"}, {status: 400})
    }

    const userId = teacherData[0].id

    if (!userId) {
        return NextResponse.json({error: "User ID not found"}, {status: 400})
    }

    const userData = await db
        .select({image: user.image})
        .from(user)
        .where(eq(user.id, userId))

    if (!userData.length) {
        return NextResponse.json({error: "User not found"}, {status: 400})
    }

    const imgUrl = userData[0].image;

    if (!imgUrl) {
        return NextResponse.json({success: true})
    }

    const bucketName = process.env.CLOUDFLARE_IMAGES_BUCKET_NAME!;
    const Key = imgUrl.replace(`${bucketName}/`, "")


    try {
        await db
            .update(user)
            .set({image: null})
            .where(eq(user.id, userId))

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