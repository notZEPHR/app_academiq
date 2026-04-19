import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, eq} from "drizzle-orm";
import {department} from "@/drizzle/schema/department-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {departmentHead} from "@/drizzle/schema/department-head-schema";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";

type NewDepartment = typeof department.$inferInsert;
type NewDepartmentHead = typeof departmentHead.$inferInsert;
type UpdatedTeacher = Partial<typeof teacher.$inferInsert>;

export const POST = async (req: Request) => {
    const {userId, organizationId} = await apiAuthentication();

    const body = await req.json()

    try {
        const {info} = body
        const {name, head} = info

        if (!name) {
            return NextResponse.json({success: false, error: "Missing name"}, {status: 400})
        }

        await db.transaction(async (tx) => {
            // Add department to database
            const newDepartment: NewDepartment = {
                organizationId,
                name,
                updatedAt: new Date()
            }
            const [newDept] = await tx
                .insert(department)
                .values(newDepartment)
                .returning({id: department.id})


            if (!newDept) {
                throw new Error("Failed to insert department")
            }
            const deptId = newDept.id;

            if (head) {
                const newDepartmentHead: NewDepartmentHead = {
                    departmentId: deptId,
                    teacherId: head,
                }
                await tx.insert(departmentHead)
                    .values(newDepartmentHead)

                const updatedTeacher: UpdatedTeacher = {
                    isDeptHead: true
                }
                await tx.update(teacher)
                    .set(updatedTeacher)
                    .where(
                        and(
                            eq(teacher.organizationId, organizationId),
                            eq(teacher.id, head)
                        )
                    )
            }

            await tx.insert(recentActivity).values({
                organizationId,
                userId,
                title: `Added the ${name} department`,
                type: "department.added"
            })
        });

        return NextResponse.json({success: true, message: "Department added successfully"});
    } catch (error: any) {
        const pgError = error?.cause ?? error;
        if (pgError?.code === "23505") {
            if (pgError?.constraint_name === "unique_department_head_teacher") {
                return NextResponse.json({
                    success: false,
                    error: "Teacher already assigned to separate department"
                }, {status: 400})
            }
        }
        console.error("Error adding department:", error);
        return NextResponse.json({
            success: false,
            error: error.message || "Failed to add department"
        }, {status: 500});
    }
}
