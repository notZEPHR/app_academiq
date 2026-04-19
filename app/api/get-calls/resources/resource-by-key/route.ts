import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {getSignedUrl} from "@aws-sdk/s3-request-presigner";
import {s3} from "@/lib/cloudflare/s3-client";
import {GetObjectCommand} from "@aws-sdk/client-s3";

export const GET = async (req: NextRequest) => {
    await apiAuthentication();

    const {searchParams} = new URL(req.url);
    const Key = searchParams.get("key")

    if (!Key) {
        return NextResponse.json({success: false, error: "Invalid resource key"}, {status: 400})
    }

    try {
        const command = new GetObjectCommand({
            Bucket: process.env.CLOUDFLARE_BUCKET_NAME!,
            Key
        })

        const expires = {expiresIn: 3600}
        const signedUrl = await getSignedUrl(s3, command, expires)

        return NextResponse.json(signedUrl)
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({error: error.message}, {status: 500})
    }
}