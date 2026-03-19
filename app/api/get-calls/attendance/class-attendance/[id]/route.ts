import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextRequest, NextResponse} from "next/server";
import {db} from "@/drizzle";
import {and, desc, eq, inArray} from "drizzle-orm";
import {classes} from "@/drizzle/schema/class-schema";
import {attendanceSession} from "@/drizzle/schema/attendance-session-schema";
import {studentAttendance} from "@/drizzle/schema/student-attendance-schema";
import {student} from "@/drizzle/schema/student-schema";
import {behaviourNote} from "@/drizzle/schema/behaviour-note-schema";
import {user} from "@/drizzle/schema/auth-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";

export const GET = async (
    req: NextRequest,
    {params}: { params: Promise<{ id: string }> }
) => {
    const session = await apiAuthentication();
    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const {id: classId} = await params;

    if (!classId) {
        return NextResponse.json({success: false, error: "Invalid Class ID"}, {status: 400})
    }

    const {searchParams} = new URL(req.url);
    const date = searchParams.get("date")

    try {
        const [sessionRes] = await db
            .select({
                id: attendanceSession.id,
                date: attendanceSession.sessionDate,
                name: classes.name,
                teacher: user.name,
            })
            .from(attendanceSession)
            .innerJoin(teacher, eq(attendanceSession.teacherId, teacher.id))
            .innerJoin(user, eq(teacher.userId, user.id))
            .innerJoin(classes, eq(attendanceSession.classId, classes.id))
            .where(
                and(
                    eq(attendanceSession.organizationId, organizationId),
                    date
                        ? and(
                            eq(attendanceSession.classId, classId),
                            eq(attendanceSession.sessionDate, date),
                        )
                        : eq(attendanceSession.classId, classId)
                )
            )
            .orderBy(desc(attendanceSession.sessionDate))
            .limit(1)

        if (!sessionRes) {
            return NextResponse.json({
                success: true,
                res: {
                    id: null,
                    date,
                    classname: null,
                    students: [],
                },
            })
        }

        const studentRes = await db
            .select({
                id: studentAttendance.studentId,
                studentName: student.name,
                status: studentAttendance.status
            })
            .from(studentAttendance)
            .innerJoin(student, eq(studentAttendance.studentId, student.id))
            .where(eq(studentAttendance.attendanceSessionId, sessionRes.id))

        const notes = studentRes.length
            ? await db
                .select({
                    id: behaviourNote.id,
                    studentId: behaviourNote.studentId,
                    text: behaviourNote.note,
                    type: behaviourNote.type,
                })
                .from(behaviourNote)
                .where(
                    and(
                        eq(behaviourNote.date, sessionRes.date),
                        eq(behaviourNote.organizationId, organizationId),
                        eq(behaviourNote.category, "attendance"),
                        inArray(
                            behaviourNote.studentId,
                            studentRes.map(s => s.id)
                        )
                    )
                )
            : []

        const res = {
            id: sessionRes.id,
            date: sessionRes.date,
            classname: sessionRes.name,
            students: studentRes.map(s => {
                const note = notes.find(n => n.studentId === s.id) ?? null
                return {
                    id: s.id,
                    name: s.studentName,
                    status: s.status,
                    notes: note
                        ? {id: note.id, text: note.text, type: note.type, teacher: sessionRes.teacher}
                        : null,
                }
            })
        }
        return NextResponse.json({success: true, res});
    } catch (error: any) {
        console.error(error);
        return NextResponse.json({success: false, error: error.message}, {status: 500});
    }
}
