import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {getSignedUrl} from "@aws-sdk/s3-request-presigner";
import {s3} from "@/lib/cloudflare/s3-client";
import {GetObjectCommand} from "@aws-sdk/client-s3";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {teacher} from "@/drizzle/schema/teacher-schema";

export const GET = async (
    _req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const {id: teacherId} = await params;

    if (!teacherId) {
        return NextResponse.json({success: false, error: "Invalid teacher ID"}, {status: 400})
    }

    try {
        const teacherData = await db.query.teacher.findFirst({
            where: and(
                eq(teacher.id, teacherId),
                eq(teacher.organizationId, organizationId)
            ),
        })
        if (!teacherData?.resumeKey) {
            return NextResponse.json({error: "Resume not found"}, {status: 400})
        }

        const command = new GetObjectCommand({
            Bucket: process.env.CLOUDFLARE_BUCKET_NAME!,
            Key: teacherData.resumeKey
        })

        const expires = {expiresIn: 3600}
        const signedUrl = await getSignedUrl(s3, command, expires)

        return NextResponse.json(signedUrl)
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({error: error.message}, {status: 500})
    }
}