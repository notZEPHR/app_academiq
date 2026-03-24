import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {application} from "@/drizzle/schema/application-schema";
import {desc, eq, sql} from "drizzle-orm";
import {classes} from "@/drizzle/schema/class-schema";
import {applicationGuardian} from "@/drizzle/schema/application-guardian-schema";
import {alias} from "drizzle-orm/pg-core";
import {user} from "@/drizzle/schema/auth-schema";


export const GET = async () => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const g = alias(applicationGuardian, "g")

    try {
        const res = await db
            .select({
                id: application.id,
                applicationNumber: application.applicationNumber,
                name: application.name,
                dateOfBirth: application.dateOfBirth,
                gender: application.gender,
                photo: application.photo,
                address: application.address,
                city: application.region,
                zipCode: application.zipCode,
                assignedClassId: application.assignedClass,
                assignedClass: sql<string>`(SELECT c.name FROM ${classes} AS c WHERE c.id = ${application.assignedClass})`,
                status: application.status,
                studentId: application.studentId,
                applicationDate: application.createdAt,
                reviewedBy: sql<string>`(SELECT u.name FROM ${user} AS u WHERE u.id = ${application.reviewedBy})`,
                reviewedOn: application.reviewedOn,
                guardians: sql`jsonb_agg
                (
                    jsonb_build_object(
                    'id', g.id,
                    'name', g.name,
                    'email', g.email,
                    'gender', g.gender,
                    'phone', g.phone,
                    'nida', g.nida,
                    'address', g.address,
                    'region', g.region,
                    'zipCode', g.zip_code,
                    'relationship', g.relationship
                   )
                 )`
            })
            .from(application)
            .leftJoin(g, eq(g.applicationId, application.id))
            .where(eq(application.organizationId, organizationId))
            .groupBy(application.id)
            .orderBy(desc(application.createdAt))
            .limit(50)

        return NextResponse.json({success: true, res}, {status: 200})
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({error: error || "Failed to fetch applications"})
    }
}