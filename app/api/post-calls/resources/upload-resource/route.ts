import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import crypto from "crypto";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand, PutObjectCommand} from "@aws-sdk/client-s3";
import {db} from "@/drizzle";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {uploadResourceSchema} from "@/lib/formSchemas";
import {resource} from "@/drizzle/schema/resource-schema";

type NewResource = typeof resource.$inferInsert;

export const POST = async (req: NextRequest) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    const userId = session.user.id

    if (!userId) {
        return NextResponse.json({success: false, error: "User ID not found"}, {status: 400})
    }

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const formData = await req.formData();
    const data = {
        name: formData.get("name"),
        type: formData.get("type"),
        resource: formData.get("resource")
    }

    const parsed = uploadResourceSchema.safeParse(data)
    if (!parsed.success) {
        return NextResponse.json({success: false, error: "Missing required parameters"}, {status: 400})
    }

    const {name, type, resource: file} = parsed.data

    if (!name) {
        return NextResponse.json({success: false, error: "Results name is required"}, {status: 400})
    }

    if (!type) {
        return NextResponse.json({success: false, error: "Invalid or no Class ID"}, {status: 400})
    }

    if (!file) {
        return NextResponse.json({success: false, error: "File is required"}, {status: 400})
    }

    if (file.size > 10 * 1024 * 1024) {
        return NextResponse.json({error: "Resource too large. Max size allowed is 10MB"}, {status: 400})
    }

    let resourceKey: string = "";
    const privateBucketName = process.env.CLOUDFLARE_BUCKET_NAME!;

    try {
        const originalName = file.name.toLowerCase()
        const contentType = file.type

        const typeFolderMap: Record<string, string> = {
            pdf: "pdf",
            doc: "docs",
            docx: "docs",
            xls: "excel",
            xlsx: "excel",
            csv: "excel",
            jpg: "image",
            png: "image",
        };

        const extensionMap: Record<string, string> = {
            "application/pdf": "pdf",
            "application/msword": "doc",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
            "image/jpeg": "jpg",
            "image/png": "png",
            "application/vnd.ms-excel": "xls",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
            "text/csv": "csv"
        }

        const extension = extensionMap[contentType]
        if (!extension) {
            throw new Error("No extension found")
        }
        const folder = typeFolderMap[extension]
        if (!folder) {
            throw new Error("Unsupported file type")
        }

        const isValid =
            extension &&
            originalName.endsWith(`.${extensionMap[contentType]}`);

        if (!isValid) {
            return NextResponse.json({success: false, error: "Unsupported file type"}, {status: 400})
        }

        const newFileName = crypto.randomUUID()

        const arrayBuffer = await file.arrayBuffer();

        const date = new Date().toISOString().split("T")[0];
        const filePath = `${organizationId}/resources/other/${folder}/${date}/${newFileName}.${extension}`;

        const buffer = Buffer.from(arrayBuffer)

        await s3.send(
            new PutObjectCommand({
                Bucket: privateBucketName,
                Key: filePath,
                Body: buffer,
                ContentType: file.type
            })
        )
        resourceKey = filePath

        const resourceType = typeFolderMap[extension]
        if (!resourceType) {
            throw new Error("Unsupported file type")
        }

        await db.transaction(async (tx) => {
            const newResource: NewResource = {
                organizationId,
                userId,
                name,
                type: resourceType,
                size: file.size,
                resourceKey,
            }
            await tx
                .insert(resource)
                .values(newResource)

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId: session.session.userId,
                    title: `Uploaded ${name} to the library`,
                    type: "resource.uploaded"
                })
        });

        return NextResponse.json({success: true, message: "Results uploaded successfully"});
    } catch (error: any) {
        console.error(error);
        if (resourceKey) {
            await s3.send(
                new DeleteObjectCommand({
                    Bucket: privateBucketName,
                    Key: resourceKey,
                })
            )
        }
        return NextResponse.json({success: false, error: error.message || "Something went wrong"}, {status: 500});
    }
}
