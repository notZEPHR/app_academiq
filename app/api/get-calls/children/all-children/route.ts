import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";

export const GET = async () => {
    const {role, userId, organizationId} = await apiAuthentication();

    if (role !== "parent") {
        return NextResponse.json({success: false, error: "Unauthorized role"}, {status: 401})
    }

    try {
        const data = await db.query.guardian.findMany({
            where: (guardian, {eq, and}) =>
                and(
                    eq(guardian.organizationId, organizationId),
                    eq(guardian.userId, userId)
                )
            ,
            with: {
                guardianStudents: {
                    with: {
                        student: {
                            columns: {
                                id: true,
                                name: true,
                                image: true,
                                classId: true,
                            },
                            with: {
                                class: {
                                    columns: {
                                        id: true,
                                        name: true,
                                    }
                                }
                            }
                        },
                    },
                }
            }
        })

        const res = data.map(guardian => ({
            id: guardian.id,
            children: guardian.guardianStudents
                .map((gs) => gs.student)
                .filter(Boolean)
                .map((student) => ({
                    id: student.id,
                    name: student.name,
                    image: student.image,
                    classId: student.class?.id ?? "N/A",
                    classname: student.class?.name ?? "N/A",
                })),
        }))

        return NextResponse.json({success: true, res})
    } catch (error: any) {
        console.error(error)
        return NextResponse.json({success: false, error: "Failed to get children"})
    }
}