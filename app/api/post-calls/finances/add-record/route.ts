import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand, PutObjectCommand} from "@aws-sdk/client-s3";
import crypto from "crypto";
import {uploadFinanceRecordSchema} from "@/lib/formSchemas";
import {z} from "zod";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {fee} from "@/drizzle/schema/fee-schema";
import {salary} from "@/drizzle/schema/salary-schema";
import {expense} from "@/drizzle/schema/expense-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {and, eq} from "drizzle-orm";
import {revenue} from "@/drizzle/schema/revenue-schema";

type FeeRecord = typeof fee.$inferInsert;
type SalaryRecord = typeof salary.$inferInsert;
type ExpenseRecord = typeof expense.$inferInsert;
type RevenueRecord = typeof revenue.$inferInsert;

export const POST = async (req: NextRequest) => {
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

    const formData = await req.formData()

    const rawData = {
        type: formData.get("type"),
        name: formData.get("name"),
        amount: formData.get("amount"),
        date: formData.get("date"),
        class: formData.get("class"),
        category: formData.get("category"),
        receipt: formData.get("receipt"),
    }

    const results = uploadFinanceRecordSchema.safeParse(rawData);

    if (!results.success) {
        return NextResponse.json({error: z.prettifyError(results.error)}, {status: 400})
    }

    const validatedData = results.data;

    let receiptKey: string | null = null;
    const privateBucketName = process.env.CLOUDFLARE_BUCKET_NAME!;

    try {
        if (validatedData.type === "fee" || validatedData.type === "expense") {
            if (!validatedData.receipt) {
                throw new Error("Receipt not found")
            }
            const contentType = validatedData.receipt.type

            let extension: string;

            if (contentType === "application/pdf") {
                extension = "pdf"
            } else if (contentType.startsWith("image/")) {
                const [, ext] = contentType.split("/");
                if (!ext) {
                    throw new Error("Invalid file type")
                }
                extension = ext
            } else {
                throw new Error("Unsupported file type")
            }

            const newFileName = crypto.randomUUID()

            const filePath = `${organizationId}/resources/receipts/${validatedData.date}/${newFileName}.${extension}`;

            const arrayBuffer = await validatedData.receipt.arrayBuffer()
            const buffer = Buffer.from(arrayBuffer)

            await s3.send(
                new PutObjectCommand({
                    Bucket: privateBucketName,
                    Key: filePath,
                    Body: buffer,
                    ContentType: validatedData.receipt.type
                })
            )
            receiptKey = filePath
        }

        await db.transaction(async (tx) => {
            if (!userId) {
                throw new Error("Failed to create user")
            }

            if (validatedData.type === "fee") {
                const feeRecord: FeeRecord = {
                    organizationId,
                    userId,
                    studentId: validatedData.name,
                    classId: validatedData.class,
                    amount: Number(validatedData.amount),
                    paymentDate: validatedData.date,
                    receiptKey,
                }
                await tx
                    .insert(fee)
                    .values(feeRecord)

                const revenueRecord: RevenueRecord = {
                    organizationId,
                    userId,
                    amount: Number(validatedData.amount),
                }

                await tx
                    .insert(revenue)
                    .values(revenueRecord)
            }

            if (validatedData.type === "salary") {
                let staffId = validatedData.name;
                if (validatedData.category === "teaching") {
                    const [teacherRes] = await tx
                        .select({id: teacher.userId})
                        .from(teacher)
                        .where(
                            and(
                                eq(teacher.organizationId, organizationId),
                                eq(teacher.id, validatedData.name)
                            )
                        )
                        .limit(1)

                    if (!teacherRes) {
                        throw new Error("Teacher not found")
                    }
                    staffId = teacherRes.id;
                }
                const salaryRecord: SalaryRecord = {
                    organizationId,
                    staffId,
                    category: validatedData.category,
                    amount: Number(validatedData.amount),
                    paymentDate: validatedData.date,
                }
                await tx
                    .insert(salary)
                    .values(salaryRecord)
            }

            if (validatedData.type === "expense") {
                const expenseRecord: ExpenseRecord = {
                    organizationId,
                    userId,
                    name: validatedData.name,
                    amount: Number(validatedData.amount),
                    expenseDate: validatedData.date,
                    receiptKey,
                }
                await tx
                    .insert(expense)
                    .values(expenseRecord)
            }

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId: session.user.id,
                    title: `Added a ${validatedData.type} record`,
                    type: "record.added"
                })
        })

        return NextResponse.json({success: true})
    } catch (error) {
        console.error(error)

        if (receiptKey) {
            await s3.send(new DeleteObjectCommand({Bucket: privateBucketName, Key: receiptKey}))
        }

        return NextResponse.json({error: (error as Error).message || "Failed"}, {status: 500})
    }
}