import {authClient} from "@/lib/auth/auth-client";
import {Application, ApplicationGuardian, AttendanceStatus, Grade, NoteType} from "@/types/utils";
import {z} from "zod";
import {PasskeySchema, twoFactorAuthSchema, updatePasswordSchema} from "@/lib/formSchemas";
import {normalizePhoneNumber} from "@/lib/utils";
import {Role} from "@/lib/sidebar-data";

type updatePasswordInput = z.infer<typeof updatePasswordSchema>
type addPasskey = z.infer<typeof PasskeySchema>
type twoFactorAuth = z.infer<typeof twoFactorAuthSchema>

type Organization = {
    slug: string;
    orgName: string;
    email: string;
    address: string;
    region: string;
    gradeScale: Omit<Grade, "id">[];
}
type UserInvite = {
    userOrganizationId: string;
    email: string;
    user_role: Role;
}
export const updateUserPassword = async ({data}: { data: updatePasswordInput }) => {
    const {confirmPassword, ...payload} = data;
    const {data: newUser, error} = await authClient.changePassword({...payload})

    if (error) {
        throw (error.message)
    }

    return newUser
}
export const addUserPasskey = async ({data}: { data: addPasskey }) => {
    const {data: passkey, error: addPasskeyError} = await authClient.passkey.addPasskey({...data})

    if (addPasskeyError) {
        throw (addPasskeyError.message)
    }

    return passkey
}
export const removeUserPasskey = async ({id}: { id: string }) => {
    const {data: status, error: removePasskeyError} = await authClient.passkey.deletePasskey({id})

    if (removePasskeyError) {
        throw (removePasskeyError.message)
    }

    return status
}
export const enable2FA = async ({data}: { data: twoFactorAuth }) => {
    const {data: backupCodes, error: twoFactorError} = await authClient.twoFactor.enable({...data})

    if (twoFactorError) {
        throw (twoFactorError.message)
    }

    return backupCodes
}
export const disable2FA = async ({data}: { data: twoFactorAuth }) => {
    const {data: backupCodes, error: twoFactorError} = await authClient.twoFactor.disable({...data})

    if (twoFactorError) {
        throw (twoFactorError.message)
    }

    return backupCodes
}
export const revokeOtherSessions = async () => {
    const {data: status, error: revokeError} = await authClient.revokeOtherSessions()

    if (revokeError) {
        throw (revokeError.message)
    }

    return status
}
export const sendUserInvitation = async (values: UserInvite) => {
    const response = await fetch("/api/post-calls/invitations/insert-user-invite", {
        method: "POST",
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(values),
    })

    const resData = await response.json()

    if (!response.ok) {
        console.error(resData.error)
        throw new Error(resData.error)
    }

    return resData
}
export const cancelUserInvitation = async ({invitationId}: { invitationId: string }) => {
    const {
        data: cancelInvitation,
        error: invitationCancelError
    } = await authClient.organization.cancelInvitation({invitationId})

    if (invitationCancelError) {
        throw (invitationCancelError.message)
    }

    const {status} = cancelInvitation

    return status
}
export const rejectUserInvitation = async ({invitationId}: { invitationId: string }) => {
    const {
        data: rejectInvitation,
        error: invitationRejectError
    } = await authClient.organization.rejectInvitation({invitationId})

    if (invitationRejectError) {
        throw (invitationRejectError.message)
    }

    return rejectInvitation.invitation?.status
}
export const acceptUserInvitation = async ({invitationId}: { invitationId: string }) => {
    const {
        data: acceptInvitation,
        error: invitationRejectError
    } = await authClient.organization.acceptInvitation({invitationId})

    if (invitationRejectError) {
        throw (invitationRejectError.message)
    }

    return acceptInvitation.invitation?.organizationId
}
export const addGrades = async ({organizationId, gradeScale}: { organizationId: string, gradeScale: Grade[] }) => {
    const res = await fetch("/api/post-calls/organization/add-organization-grades", {
        method: "POST",
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({gradeScale, organizationId})
    })
    if (!res.ok) {
        throw new Error('Failed to add grades')
    }
    return res
}
export const updateGradesScale = async (gradeScale: Array<Pick<Grade, "letterGrade" | "minScore" | "maxScore">>) => {
    const res = await fetch("/api/patch-calls/grades/update-grade-scale", {
        method: "PATCH",
        headers: {"content-type": "application/json"},
        body: JSON.stringify({gradeScale}),
    })

    const resData = await res.json().catch(() => ({}));

    if (!res.ok) {
        const message =
            (resData as any)?.error?.formErrors?.[0] ||
            (resData as any)?.error?.message ||
            (resData as any)?.error ||
            "Failed to update grades";
        throw new Error(message);
    }

    return resData;
}
export const addOrganization = async ({slug, orgName, email, address, region, gradeScale}: Organization) => {
    const data = {slug, orgName, email, address, region, gradeScale}
    const res = await fetch("/api/post-calls/organization/add-organization", {
        method: "POST",
        headers: {"content-type": "application/json"},
        body: JSON.stringify({data})
    })

    if (!res.ok) {
        throw new Error('Failed to create organization')
    }

    return res
}


type TeacherData = {
    name: string
    email: string
    gender?: "male" | "female"
    phone: string
    address: string
    zipCode?: string
    region: string
    nida: string
    dateOfBirth: string
    departmentId: string
    hireDate: string
    resume: File | null
    image: File | null
}
type UpdatedTeacherData = {
    name: string;
    email: string;
    phone: string;
    gender?: string;
    dateOfBirth: string;
    nida: string;
    address: string;
    status: string;
    image?: string | File | null | undefined;
    hireDate: string;
    departmentId: string;
    subjectId: string | string[];
}
export const addTeacher = async (data: TeacherData) => {
    const {
        name,
        email,
        gender,
        phone,
        address,
        zipCode,
        region,
        nida,
        dateOfBirth,
        departmentId,
        hireDate,
        resume,
        image
    } = data;

    const formData = new FormData();

    formData.set("name", name);
    formData.set("email", email);
    if (gender) {
        formData.set("gender", gender);
    }
    formData.set("address", address);
    if (zipCode) {
        formData.set("zipCode", zipCode);
    }
    formData.set("phone", phone);
    formData.set("region", region);
    formData.set("nida", nida);
    formData.set("dateOfBirth", dateOfBirth);
    formData.set("departmentId", departmentId);
    formData.set("hireDate", hireDate);

    if (resume) {
        formData.set("resume", resume);
    }
    if (image) formData.set("image", image);

    const res = await fetch("/api/post-calls/teacher/add-teacher", {
        method: "POST",
        body: formData
    })

    const resData = await res.json()

    if (!res.ok) {
        console.error(resData.error)
        throw new Error(resData.error || 'Failed to add teacher')
    }

    return resData
}
export const updateTeacherResume = async ({resume, id}: { resume: File, id: string }) => {

    const formData = new FormData();
    formData.set("id", id);
    formData.set("resume", resume);

    const res = await fetch("/api/patch-calls/teacher/update-teacher-resume", {
        method: "PATCH",
        body: formData
    })

    const resData = await res.json()

    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to update teacher resume')
    }
    return resData
}
export const updateTeacherData = async ({data, id}: { data: UpdatedTeacherData, id: string }) => {
    const {
        name,
        gender,
        dateOfBirth,
        email,
        phone,
        nida,
        address,
        hireDate,
        departmentId,
        subjectId,
        status,
        image: file
    } = data

    const formData = new FormData();

    formData.set("id", id);
    formData.set("name", name);
    if (gender) {
        formData.set("gender", gender)
    }
    formData.set("dateOfBirth", dateOfBirth)
    formData.set("email", email)
    formData.set("phone", normalizePhoneNumber(phone))
    formData.set("nida", nida)
    formData.set("address", address)
    formData.set("hireDate", hireDate)
    formData.set("departmentId", departmentId)
    Array.isArray(subjectId)
        ? subjectId.forEach(sub => {
            formData.append("subjectId", sub)
        })
        : formData.set("subjectId", subjectId);
    formData.set("status", status)

    if (file) {
        formData.set("file", file);
    }

    const res = await fetch("/api/patch-calls/teacher/update-teacher-data", {
        method: "PATCH",
        body: formData
    })

    const resData = await res.json()

    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to update teacher data')
    }

    return resData
}
export const removeTeacherImage = async (id: string) => {
    const res = await fetch(`/api/delete-calls/teacher/${id}`, {
        method: "DELETE"
    })

    if (!res.ok) {
        throw new Error('Failed to remove teacher image')
    }
}


type UserData = {
    user: {
        id: string
        createdAt: Date
        updatedAt: Date
        email: string
        emailVerified: boolean
        name: string
        image?: string | null | undefined
        gender: string
        phone?: string | null | undefined
        userRole?: string | null | undefined
        banned: boolean | null | undefined
        role?: string | null | undefined
        banReason?: string | null | undefined
    };
    data: {
        name: string;
        email: string;
        phone?: string | null | undefined;
        gender?: string | undefined;
        photo?: File | null | undefined;
    }
}
export const updateUserData = async ({data, user}: UserData) => {
    const {name, email, phone, gender, photo: file} = data
    const formData = new FormData();

    if (file) {
        formData.set("file", file);

        const dbRes = await fetch("api/patch-calls/user/update-user-image", {
            method: "PATCH",
            body: formData
        })

        if (!dbRes.ok) {
            console.error(await dbRes.text())
            throw new Error('Failed to update user image')
        }
    }

    const promises = [
        authClient.updateUser({
            name,
            phone: phone ? normalizePhoneNumber(phone) : undefined,
            gender
        })
    ]

    const emailChanged = data.email !== user?.email

    if (emailChanged) {
        promises.push(
            authClient.changeEmail({
                newEmail: email,
                callbackURL: "/settings"
            })
        )
    }

    const results = await Promise.all(promises)

    const updatedUserInfo = results[0];
    const updatedUserEmail = results[1];

    if (updatedUserInfo?.error) {
        throw new Error(updatedUserInfo.error.message || "Failed to update profile");
    }

    if (updatedUserEmail?.error) {
        throw new Error(updatedUserEmail.error.message || "Failed to update email");
    }

    return {emailChanged}
}
export const removeUserImage = async () => {
    const res = await fetch("/api/delete-calls/user/remove-user-image", {
        method: "DELETE"
    })
    if (!res.ok) {
        throw new Error('Failed to remove user image')
    }
    return res.json()
}


type StudentData = {
    name: string;
    gender?: string;
    dateOfBirth: string;
    admissionNumber: string;
    enrollmentDate: string;
    status: string;
    image?: File | string | null | undefined;
    class: string;
}
export const updateStudentData = async ({data, id}: { data: StudentData, id: string }) => {
    const {name, gender, dateOfBirth, admissionNumber, enrollmentDate, status, image: file} = data
    const studentClass = data.class

    const formData = new FormData();

    formData.set("id", id);
    formData.set("name", name);
    if (gender) {
        formData.set("gender", gender)
    }
    formData.set("dateOfBirth", dateOfBirth)
    formData.set("admissionNumber", admissionNumber)
    formData.set("enrollmentDate", enrollmentDate)
    formData.set("status", status)
    formData.set("studentClass", studentClass)

    if (file) {
        formData.set("file", file);
    }

    const res = await fetch("/api/patch-calls/student/update-student-data", {
        method: "PATCH",
        body: formData
    })

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to update student data')
    }

    return resData
}
export const removeStudentImage = async (id: string) => {
    const res = await fetch(`/api/delete-calls/student/${id}`, {
        method: "DELETE",
    })

    if (!res.ok) {
        throw new Error('Failed to remove student image')
    }
}


type SubjectData = {
    id: string;
    name: string
    departmentId: string
    classes: string[]
    teachers: string[]
}
export const addSubject = async (data: Omit<SubjectData, "id">) => {
    const res = await fetch('/api/post-calls/subjects/add-subject', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(data),
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to add subject')
    }

    return resData
}
export const updateSubject = async (data: SubjectData) => {
    const res = await fetch('/api/patch-calls/subjects/update-subject', {
        method: 'PATCH',
        body: JSON.stringify({data}),
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to update subject')
    }

    return resData
}
export const removeSubject = async (id: string) => {
    const res = await fetch(`/api/delete-calls/subjects/${id}`, {
        method: 'DELETE',
    });

    if (!res.ok) {
        throw new Error('Failed to remove subject')
    }
}


type ClassData = {
    id: string;
    name: string
    departmentId: string
    teacherId: string
}
export const addClass = async (data: Omit<ClassData, "id">) => {
    const res = await fetch('/api/post-calls/classes/add-class', {
        method: 'POST',
        body: JSON.stringify({data}),
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to add class')
    }

    return resData
}
export const updateClass = async (data: ClassData) => {
    const res = await fetch('/api/patch-calls/classes/update-class', {
        method: 'PATCH',
        body: JSON.stringify({data}),
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to update class')
    }

    return resData
}
export const removeClass = async (id: string) => {
    const res = await fetch(`/api/delete-calls/classes/${id}`, {
        method: 'DELETE',
    });

    if (!res.ok) {
        throw new Error('Failed to remove class')
    }
}

type ApplicationData = {
    name: string
    gender: string
    dateOfBirth: string
    image: File | null
    address: string
    region: string
    zipCode: string
    applicationNumber: string
    departmentId: string
    classId: string
    guardians: ApplicationGuardian[]
}
export const addApplication = async (application: ApplicationData) => {
    const {
        name,
        gender,
        dateOfBirth,
        image,
        address,
        region,
        zipCode,
        applicationNumber,
        departmentId,
        classId,
        guardians
    } = application

    const formData = new FormData();

    formData.set("name", name);
    formData.set("gender", gender);
    formData.set("dateOfBirth", dateOfBirth);
    if (image) {
        formData.set("image", image)
    }
    formData.set("address", address);
    formData.set("region", region);
    formData.set("applicationNumber", applicationNumber);
    formData.set("zipCode", zipCode);
    formData.set("departmentId", departmentId);
    formData.set("classId", classId);
    formData.append("guardians", JSON.stringify(guardians))

    const res = await fetch('/api/post-calls/applications/add-application', {
        method: 'POST',
        body: formData,
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error(resData.error || 'Failed to add application')
    }

    return resData
}
export const acceptApplication = async (application: Application) => {

    const res = await fetch('/api/post-calls/applications/accept-application', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(application),
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error(resData.error || 'Failed to accept application')
    }

    return resData
}
export const rejectApplication = async (id: string) => {
    const res = await fetch('/api/post-calls/applications/reject-application', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({id}),
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to accept application')
    }

    return resData
}

type DepartmentData = {
    id: string;
    name: string
    head?: string
}
export const addDepartment = async (info: Omit<DepartmentData, "id">) => {
    const res = await fetch('/api/post-calls/departments/add-department', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({info}),
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to add department')
    }

    return resData
}
export const updateDepartmentData = async (data: DepartmentData) => {
    const res = await fetch('/api/patch-calls/departments/update-department', {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({data}),
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to update department')
    }

    return resData
}
export const removeDepartment = async (id: string) => {
    const res = await fetch(`/api/delete-calls/departments/${id}`, {
        method: 'DELETE',
    });

    if (!res.ok) {
        throw new Error('Failed to remove department')
    }
}

type MarkAttendanceData = {
    classId: string
    attendanceData: {
        studentId: string
        attendance: AttendanceStatus
        note: {
            type: NoteType
            note: string
        } | null
    }[]
}
type UpdateAttendanceData = MarkAttendanceData & {
    attendanceSessionId: string
    sessionDate: string
}
export const markAttendance = async (data: MarkAttendanceData) => {
    const res = await fetch('/api/post-calls/attendance/mark-attendance', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({data}),
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to mark attendance')
    }

    return resData
}
export const updateAttendance = async (data: UpdateAttendanceData) => {
    const res = await fetch('/api/patch-calls/attendance/update-attendance', {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({data}),
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to edit attendance')
    }

    return resData
}

type ExamData = {
    id: string
    name: string
    classes: string[]
    date: string
    startTime: string
    endTime: string
    description?: string
}
export const addExam = async (data: Omit<ExamData, "id">) => {
    console.log("the exam data is:", data)

    const res = await fetch('/api/post-calls/exams/add-exam', {
        method: 'POST',
        body: JSON.stringify({data}),
    });

    const resData = await res.json()

    if (!res.ok) {
        const error = resData.error
        console.error(error)
        throw new Error(error || 'Failed to add exam')
    }

    return resData
}
export const editExam = async (data: ExamData) => {
    const res = await fetch('/api/patch-calls/exams/update-exam', {
        method: 'PATCH',
        body: JSON.stringify({data}),
    });

    const resData = await res.json()

    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to edit exam')
    }

    return resData
}
export const postponeExam = async ({id, name}: { id: string, name: string }) => {
    const res = await fetch("/api/patch-calls/exams/postpone-exam/", {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({id, name})
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to postpone exam')
    }

    return resData
}
export const removeExam = async (id: string) => {
    const res = await fetch(`/api/delete-calls/exams/${id}`, {
        method: 'DELETE',
    });

    if (!res.ok) {
        throw new Error('Failed to remove exam')
    }
}
export const archiveExam = async (id: string) => {
    const res = await fetch(`/api/patch-calls/exams/archive-exam/${id}`, {
        method: 'PATCH',
    });

    if (!res.ok) {
        throw new Error('Failed to archive exam')
    }
}

type PeriodData = {
    periods: {
        id?: string
        name: string
        startTime: string
        endTime: string
    }[]
}
export const createPeriods = async (data: PeriodData) => {
    const res = await fetch('/api/post-calls/periods/create-periods', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(data),
    })

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to create periods')
    }
    return resData
}
export const editPeriods = async (data: PeriodData) => {
    const res = await fetch('/api/patch-calls/periods/edit-periods', {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(data),
    })

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to update periods')
    }
    return resData
}


type ResultData = {
    name: string
    classId: string
    results: File | null
}
export const addResult = async (data: ResultData) => {
    const {name, results} = data
    const formData = new FormData();

    formData.append("name", name);
    formData.append("classId", data.classId);
    if (results) {
        formData.append("results", results);
    }

    const res = await fetch('/api/post-calls/results/add-results', {
        method: 'POST',
        body: formData,
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to add result')
    }
    return resData
}
export const archiveResults = async (id: string) => {
    const res = await fetch(`/api/patch-calls/results/archive-results/${id}`, {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
    });

    if (!res.ok) {
        throw new Error('Failed to delete results')
    }
}

type TimetableData = {
    id: string
    periodId: string
    monday?: string | null
    tuesday?: string | null
    wednesday?: string | null
    thursday?: string | null
    friday?: string | null
}
type AddTimetableData = {
    classId: string
    timetable: Omit<TimetableData, "id">[]
}

type EditTimetableData = {
    classId: string
    timetable: TimetableData[]
}
export const addTimetable = async (data: AddTimetableData) => {
    const res = await fetch('/api/post-calls/timetable/add-timetable', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(data),
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error(resData.error || 'Failed to add schedule')
    }

    return resData
}
export const editTimetable = async (data: EditTimetableData) => {
    const res = await fetch('/api/patch-calls/timetable/edit-timetable', {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(data),
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error(resData.error || 'Failed to update schedule')
    }

    return resData
}

type AssignmentData = {
    id: string
    name: string
    classes: string[]
    deadlineDate: string
    description?: string
}
export const addAssignment = async (data: Omit<AssignmentData, "id">) => {
    const res = await fetch('/api/post-calls/assignments/add-assignment', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(data),
    })

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error(resData.error || 'Failed to add assignment')
    }

    return resData
}
export const editAssignment = async (data: AssignmentData) => {
    const res = await fetch('/api/patch-calls/assignments/update-assignment', {
        method: 'PATCH',
        body: JSON.stringify({data}),
    });

    const resData = await res.json()

    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to edit assignment')
    }

    return resData
}
export const removeAssignment = async (id: string) => {
    const res = await fetch(`/api/delete-calls/assignments/${id}`, {
        method: 'DELETE',
    });

    if (!res.ok) {
        throw new Error('Failed to remove assignment')
    }
}

type AnnouncementData = {
    id: string,
    name: string,
    audienceType: string,
    group?: string[],
    date: string,
    time: string,
    priority: string,
}
export const addAnnouncement = async (data: Omit<AnnouncementData, "id">) => {
    const res = await fetch('/api/post-calls/announcements/add-announcement', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(data),
    })

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error(resData.error || 'Failed to add announcement')
    }
    return resData
}
export const editAnnouncement = async (data: AnnouncementData) => {
    const res = await fetch('/api/patch-calls/announcements/update-announcement', {
        method: 'PATCH',
        body: JSON.stringify({data}),
    });

    const resData = await res.json()

    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to edit announcement')
    }

    return resData
}
export const markAnnouncementAsRead = async (id: string) => {
    const res = await fetch(`/api/post-calls/announcements/mark-as-read/${id}`, {
        method: 'POST',
    });

    if (!res.ok) {
        throw new Error('Failed to mark announcement as read')
    }

    return true
}
export const deleteAnnouncement = async (id: string) => {
    const res = await fetch(`/api/delete-calls/announcements/${id}`, {
        method: 'DELETE',
    });

    if (!res.ok) {
        throw new Error('Failed to delete announcement')
    }
}

type Message = {
    id: string,
    title: string,
    category: string,
    recipient: string[],
    body: string,
}
export const sendMessage = async (data: Omit<Message, "id">) => {
    const res = await fetch('/api/post-calls/messages/send', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(data),
    })

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error(resData.error || 'Failed to send message')
    }

    return resData
}
export const markMessageAsRead = async (id: string) => {
    const res = await fetch(`/api/patch-calls/messages/mark-as-read/${id}`, {
        method: 'PATCH',
    });

    if (!res.ok) {
        throw new Error('Failed to mark message as read')
    }

    return true
}

type Resource = {
    name: string;
    type: string;
    resource: File | null
}
export const uploadResource = async (data: Resource) => {
    const {name, type, resource} = data
    const formData = new FormData();

    formData.append("name", name);
    formData.append("type", type);
    if (resource) {
        formData.append("resource", resource);
    }

    const res = await fetch('/api/post-calls/resources/upload-resource', {
        method: 'POST',
        body: formData,
    });

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error('Failed to upload resource')
    }
    return resData
}
export const deleteResource = async (id: string | null) => {
    if (!id) return
    const res = await fetch(`/api/delete-calls/resources/${id}`, {
        method: 'DELETE',
    });

    if (!res.ok) {
        throw new Error('Failed to delete resource')
    }
}

type Record = {
    type: "salary" | "expense" | "fee";
    name: string;
    amount: string;
    date: string;
    class?: string;
    category?: string;
    receipt?: File | null
}
export const addRecord = async (data: Record) => {
    const {type, name, amount, date, category, receipt} = data

    const formData = new FormData();
    formData.append("type", type);
    formData.append("name", name);
    formData.append("amount", amount);
    formData.append("date", date);
    if (data.class) {
        formData.append("class", data.class);
    }
    if (category) {
        formData.append("category", category);
    }
    if (receipt) {
        formData.append("receipt", receipt);
    }
    const res = await fetch('/api/post-calls/finances/add-record', {
        method: 'POST',
        body: formData
    })

    const resData = await res.json()
    if (!res.ok) {
        console.error(resData.error)
        throw new Error(resData.error || 'Failed to add record')
    }

    return resData
}

type BehaviourNote = {
    studentId: string,
    note: string;
    type: string
}
export const addBehaviourNote = async (data: BehaviourNote) => {
    const response = await fetch('/api/post-calls/students/add-behaviour-note', {
        method: 'POST',
        headers: {"content-type": "application/json"},
        body: JSON.stringify(data),
    })

    if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}

export const markNotificationAsRead = async (id: string) => {
    const res = await fetch(`api/patch-calls/notifications/mark-notification-as-read/${id}`, {
        method: 'PATCH',
    });

    if (!res.ok) {
        throw new Error('Failed to mark notifications as read')
    }

    return true
}
export const markAllNotificationsAsRead = async () => {
    const res = await fetch("api/patch-calls/notifications/mark-all-as-read", {
        method: 'PATCH',
    });

    if (!res.ok) {
        throw new Error('Failed to mark notifications as read')
    }

    return true
}
export const clearAllNotifications = async () => {
    const res = await fetch("api/patch-calls/notifications/clear-all-notifications", {
        method: 'PATCH',
    });

    if (!res.ok) {
        throw new Error('Failed to clear notifications')
    }

    return true
}