import * as XLSX from "xlsx";
import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import crypto from "crypto";
import {s3} from "@/lib/cloudflare/s3-client";
import {DeleteObjectCommand, PutObjectCommand} from "@aws-sdk/client-s3";
import {db} from "@/drizzle";
import {result} from "@/drizzle/schema/result-schema";
import {and, eq} from "drizzle-orm";
import {grades} from "@/drizzle/schema/grade-schema";
import {studentResult} from "@/drizzle/schema/student-result-schema";
import {studentResultSummary} from "@/drizzle/schema/student-result-summary-schema";
import {classResult} from "@/drizzle/schema/class-result-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {classes} from "@/drizzle/schema/class-schema";

type SheetRow = (string | number | null)[];

type NewResults = typeof result.$inferInsert;
type NewClassResults = typeof classResult.$inferInsert;
type NewStudentResult = typeof studentResult.$inferInsert;
type NewStudentResultSummary = typeof studentResultSummary.$inferInsert;

const normalizeSubjectKey = (value: string) => {
    return value.trim().toLowerCase()
}

export const POST = async (req: NextRequest) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const formData = await req.formData();
    const name = formData.get("name") as string;
    const classId = formData.get("classId") as string;
    const results = formData.get("results") as File;

    if (!name) {
        return NextResponse.json({success: false, error: "Results name is required"}, {status: 400})
    }

    if (!classId) {
        return NextResponse.json({success: false, error: "Invalid or no Class ID"}, {status: 400})
    }

    if (!results) {
        return NextResponse.json({success: false, error: "Excel file is required"}, {status: 400})
    }

    if (results.size > 5 * 1024 * 1024) {
        return NextResponse.json({error: "Excel file too large. Max size allowed is 5MB"}, {status: 400})
    }

    let resultsKey: string = "";
    const privateBucketName = process.env.CLOUDFLARE_BUCKET_NAME!;

    try {
        const arrayBuffer = await results.arrayBuffer();

        const workbook = XLSX.read(arrayBuffer, {type: "buffer"});

        const allSheetData: Record<string, SheetRow[]> = {};

        workbook.SheetNames.forEach(sheetName => {
            const sheet = workbook.Sheets[sheetName];
            if (!sheet) {
                throw new Error("Sheet not found")
            }
            allSheetData[sheetName] = XLSX.utils.sheet_to_json(sheet, {
                header: 1,
                defval: "",
                raw: true,
            }) as any [][];
        })

        const resultsSheet = allSheetData.results;
        const metadataSheet = allSheetData.metadata;

        if (!resultsSheet || !metadataSheet) {
            return NextResponse.json({
                success: false,
                error: "Workbook must contain results and metadata sheets"
            }, {status: 400})
        }

        const metadataMap = Object.fromEntries(
            metadataSheet
                .filter((row) => row.length >= 2 && row[0])
                .map((row) => [String(row[0]), row[1]])
        ) as Record<string, string>;

        const [headers, ...studentRows] = resultsSheet;
        if (!headers || headers.length < 3) {
            return NextResponse.json({success: false, error: "Results sheet header is invalid"}, {status: 400})
        }

        const firstHeader = String(headers[0]).trim()
        const secondHeader = String(headers[1]).trim()

        if (firstHeader !== "StudentId" || secondHeader !== "Student Name") {
            return NextResponse.json({
                success: false,
                error: 'Results sheet must start with "StudentId" and "StudentName"'
            }, {status: 400})
        }

        const subjectHeaders = headers.slice(2).map((value) => String(value).trim());
        if (!subjectHeaders.length) {
            return NextResponse.json({
                success: false,
                error: "No subject columns found in results sheet"
            }, {status: 400})
        }

        const subjectNameToIdMap: Record<string, string> = {};

        for (const subjectName of subjectHeaders) {
            const metadataKey = `${normalizeSubjectKey(subjectName)}Id`
            const subjectId = metadataMap[metadataKey];

            if (!subjectId) {
                return NextResponse.json({
                    success: false,
                    error: `Missing metadata entry for subject "${subjectName}". Expected key "${metadataKey}"`
                }, {status: 400})
            }
            subjectNameToIdMap[subjectName] = subjectId;
        }

        const contentType = results.type

        const extensionMap: Record<string, string> = {
            "application/vnd.ms-excel": "xls",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
            "text/csv": "csv"
        }

        const extension = extensionMap[contentType];

        if (!extension) {
            return NextResponse.json({success: false, error: "Unsupported file type"}, {status: 400})
        }
        const newFileName = crypto.randomUUID()

        const filePath = `${organizationId}/classes/results/${classId}/${newFileName}.${extension}`;

        const buffer = Buffer.from(arrayBuffer)

        await s3.send(
            new PutObjectCommand({
                Bucket: privateBucketName,
                Key: filePath,
                Body: buffer,
                ContentType: results.type
            })
        )
        resultsKey = filePath

        await db.transaction(async (tx) => {

            const [classRes] = await tx
                .select({className: classes.name})
                .from(classes)
                .where(
                    and(
                        eq(classes.id, classId),
                        eq(classes.organizationId, organizationId)
                    )
                )

            const className = classRes?.className;
            if (!className) {
                throw new Error("Class not found")
            }

            const newResults: NewResults = {
                organizationId,
                name,
                results: resultsKey,
            }
            const [resultsRes] = await tx
                .insert(result)
                .values(newResults)
                .returning({id: result.id})

            if (!resultsRes) {
                throw new Error("Results not found")
            }

            const resultId = resultsRes.id

            const newClassResults: NewClassResults = {
                resultId,
                classId
            }
            await tx
                .insert(classResult)
                .values(newClassResults)

            const allGrades = await tx
                .select({
                    id: grades.id,
                    letterGrade: grades.letterGrade,
                    minScore: grades.minScore,
                    maxScore: grades.maxScore,
                })
                .from(grades)
                .where(eq(grades.organizationId, organizationId))

            if (!allGrades.length) {
                throw new Error("No grades found for the organization");
            }

            const rowsToInsert: NewStudentResult[] = []

            for (const row of studentRows) {
                if (!row || row.every((cell) => cell === "" || cell === null)) {
                    continue;
                }

                const studentId = String(row[0] ?? "").trim();
                const studentName = String(row[1] ?? "").trim();

                if (!studentId) {
                    throw new Error(`A student row is missing StudentId. Row: ${JSON.stringify(row)}`)
                }
                if (!studentName) {
                    throw new Error(`A student row is missing Student Name. Row: ${JSON.stringify(row)}`)
                }

                if (row.length !== headers.length) {
                    throw new Error(`Row for student "${studentName}" has ${row.length} columns, but expected ${headers.length} columns but expected ${headers.length}`)
                }

                for (let subjectIndex = 0; subjectIndex < subjectHeaders.length; subjectIndex++) {
                    const subjectName = subjectHeaders[subjectIndex];
                    if (!subjectName) {
                        throw new Error("Subject name not found")
                    }

                    const rawScore = row[subjectIndex + 2];
                    const subjectId = subjectNameToIdMap[subjectName];

                    if (!subjectId) {
                        throw new Error(`Missing subjectId for subject "${subjectName}"`)
                    }

                    if (rawScore === null || rawScore === undefined || rawScore === "") {
                        throw new Error(`Missing score for student "${studentName}" in subject "${subjectName}"`)
                    }

                    const score = Number(rawScore);

                    if (Number.isNaN(score)) {
                        throw new Error(`Invalid score "${rawScore}" for student "${studentName}" in subject "${subjectName}"`)
                    }

                    const matchedGrade = allGrades.find(
                        (grade) => score >= grade.minScore && score <= grade.maxScore
                    )

                    if (!matchedGrade) {
                        throw new Error(`No matching grade found for score "${score}" for student "${studentName}" in subject "${subjectName}"`)
                    }

                    rowsToInsert.push({
                        resultId,
                        studentId,
                        subjectId,
                        classId,
                        gradeId: matchedGrade.id,
                        score,
                    })
                }
            }

            if (!rowsToInsert.length) {
                throw new Error("No valid rows found in the results sheet");
            }

            await tx
                .insert(studentResult)
                .values(rowsToInsert)


            // Insert to student_result_summary table
            const studentStats = new Map<string, { total: number; count: number, classId: string }>();

            for (const row of rowsToInsert) {
                const existing = studentStats.get(row.studentId) ?? {
                    total: 0,
                    count: 0,
                    classId: row.classId
                };

                existing.total += row.score;
                existing.count += 1;

                studentStats.set(row.studentId, existing);
            }

            const summaryRows: NewStudentResultSummary[] = [];

            const summaries = Array.from(studentStats.entries()).map(([studentId, stats]) => {
                const averageScore = Math.round(stats.total / stats.count);
                const matchedGrade = allGrades.find(
                    (grade) => averageScore >= grade.minScore && averageScore <= grade.maxScore
                );

                if (!matchedGrade) {
                    throw new Error(`No matching grade found for average score "${averageScore}" for student "${studentId}"`);
                }

                return {
                    studentId,
                    classId: stats.classId,
                    averageGradeId: matchedGrade.id,
                    averageScore,
                }
            })

            summaries.sort((a, b) => b.averageScore - a.averageScore);
            summaries.forEach((summary, index) => {
                summaryRows.push({
                    resultId,
                    studentId: summary.studentId,
                    classId: summary.classId,
                    averageGradeId: summary.averageGradeId,
                    averageScore: summary.averageScore,
                    classPosition: index + 1,
                });
            })

            await tx
                .insert(studentResultSummary)
                .values(summaryRows)

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId: session.session.userId,
                    title: `Uploaded ${name} results for class ${className}`,
                    type: "result.uploaded"
                })
        });

        return NextResponse.json({success: true, message: "Results uploaded successfully"});
    } catch (error: any) {
        console.error(error);
        if (resultsKey) {
            await s3.send(
                new DeleteObjectCommand({
                    Bucket: privateBucketName,
                    Key: resultsKey,
                })
            )
        }
        return NextResponse.json({success: false, error: error.message || "Something went wrong"}, {status: 500});
    }
}
