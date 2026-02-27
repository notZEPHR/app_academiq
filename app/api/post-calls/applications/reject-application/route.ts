import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {application} from "@/drizzle/schema/application-schema";
import {and, eq} from "drizzle-orm";

export const POST = async (req: NextRequest) => {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    const organizationId = session.session.activeOrganizationId;
    if (!organizationId) {
        return NextResponse.json({error: "Organization doesn't exist"}, {status: 400})
    }

    const body = await req.json()
    const {id} = body;

    // const publicBucketName = process.env.CLOUDFLARE_IMAGES_BUCKET_NAME!;

    try {
        // Get student image from database
        // const res = await db
        //     .select({photo: application.photo})
        //     .from(application)
        //     .where(
        //         and(
        //             eq(application.id, id),
        //             eq(application.organizationId, organizationId)
        //         )
        //     )
        //
        // if (!res.length) {
        //     throw new Error("Application not found")
        // }
        //
        // const imgUrl = res[0]?.photo ?? null;

        // Update application entry
        await db
            .update(application)
            .set({
                status: "rejected",
                reviewedBy: session.user.id,
                reviewedOn: new Date(),
            })
            .where(
                and(
                    eq(application.id, id),
                    eq(application.organizationId, organizationId)
                )
            )

        // Delete student image from Cloudflare
        // if (imgUrl) {
        //     const Key = imgUrl?.replace(`${process.env.CLOUDFLARE_IMAGES_BUCKET_URL}/`, "");
        //
        //     try {
        //         await s3.send(
        //             new DeleteObjectCommand({
        //                 Bucket: publicBucketName,
        //                 Key,
        //             })
        //         )
        //     } catch (error) {
        //         console.error(error)
        //     }
        //
        // }

        return NextResponse.json({success: true})
    } catch (error) {
        console.error(error)
        return NextResponse.json({error: (error as Error).message || "Failed"}, {status: 500})
    }
}


