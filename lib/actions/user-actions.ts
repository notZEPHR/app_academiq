import {authClient} from "@/lib/auth/auth-client";
import {Application, ApplicationGuardian, AttendanceStatus, Grade, NoteType} from "@/types/utils";
import {z} from "zod";
import {PasskeySchema, twoFactorAuthSchema, updatePasswordSchema} from "@/lib/formSchemas";

type updatePasswordInput = z.infer<typeof updatePasswordSchema>
type addPasskey = z.infer<typeof PasskeySchema>
type twoFactorAuth = z.infer<typeof twoFactorAuthSchema>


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

    if (!res.ok) {
        throw new Error('Failed to add teacher')
    }

    const {generatedPassword} = await res.json()

    // SEND EMAIL
}
export const updateTeacherResume = async ({resume, id}: { resume: File, id: string }) => {

    const formData = new FormData();
    formData.set("id", id);
    formData.set("resume", resume);

    const res = await fetch("/api/patch-calls/teacher/update-teacher-resume", {
        method: "PATCH",
        body: formData
    })

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to update teacher resume')
    }
    return await res.json()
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
    formData.set("phone", phone)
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

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to update teacher data')
    }

    return await res.json()
}
export const removeTeacherImage = async (id: string) => {
    await fetch(`/api/delete-calls/teacher/${id}`, {
        method: "DELETE"
    })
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
            phone,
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
    const updatedUserEmail = results[1] ?? {error: false}

    if (updatedUserInfo.error) {
        throw new Error(updatedUserInfo.error.message || "Failed to update profile");
    }

    if (updatedUserEmail.error) {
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

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to update student data')
    }

    return await res.json()
}
export const removeStudentImage = async (id: string) => {
    await fetch(`/api/delete-calls/student/${id}`, {
        method: "DELETE",
    })
}


type SubjectData = {
    id: string;
    name: string
    departmentId: string
    classes: string[]
    teachers: string[]
}
export const addSubject = async (data: Omit<SubjectData, "id">) => {
    const {name, departmentId, classes, teachers} = data

    const formData = new FormData();

    formData.set("name", name);
    formData.set("departmentId", departmentId);
    formData.set("classes", classes.join(','));
    formData.set("teachers", teachers.join(','));

    const res = await fetch('/api/post-calls/subjects/add-subject', {
        method: 'POST',
        body: formData,
    });

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to add subject')
    }

    return await res.json()
}
export const updateSubject = async (data: SubjectData) => {
    const {id, name, departmentId, classes, teachers} = data

    const formData = new FormData();

    formData.set("id", id);
    formData.set("name", name);
    formData.set("departmentId", departmentId);
    formData.set("classes", classes.join(','));
    formData.set("teachers", teachers.join(','));

    const res = await fetch('/api/patch-calls/subjects/update-subject', {
        method: 'PATCH',
        body: formData,
    });

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to update subject')
    }

    return await res.json()
}
export const removeSubject = async (id: string) => {
    await fetch(`/api/delete-calls/subjects/${id}`, {
        method: 'DELETE',
    });
}


type ClassData = {
    name: string
    departmentId: string
    teacherId: string
}
type UpdatedClassData = {
    id: string
    data: {
        name: string
        departmentId: string
        teacherId: string
    }
}
export const addClass = async (data: ClassData) => {
    const {name, departmentId, teacherId} = data

    const formData = new FormData();

    formData.set("name", name);
    formData.set("departmentId", departmentId);
    formData.set("teacherId", teacherId);

    const res = await fetch('/api/post-calls/classes/add-class', {
        method: 'POST',
        body: formData,
    });

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to add class')
    }

    return await res.json()
}
export const updateClass = async ({data, id}: UpdatedClassData) => {
    const {name, departmentId, teacherId} = data

    const formData = new FormData();

    formData.set("id", id);
    formData.set("name", name);
    formData.set("departmentId", departmentId);
    formData.set("teacherId", teacherId);

    const res = await fetch('/api/patch-calls/classes/update-class', {
        method: 'PATCH',
        body: formData,
    });

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to update class')
    }

    return await res.json()
}
export const removeClass = async (id: string) => {
    await fetch(`/api/delete-calls/classes/${id}`, {
        method: 'DELETE',
    });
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

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to add application')
    }

    return await res.json()
}
export const acceptApplication = async (application: Application) => {

    const res = await fetch('/api/post-calls/applications/accept-application', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(application),
    });

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to accept application')
    }

    return await res.json()
}
export const rejectApplication = async (id: string) => {
    const res = await fetch('/api/post-calls/applications/reject-application', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({id}),
    });

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to accept application')
    }

    return await res.json()
}

type DepartmentData = {
    name: string
    head?: string
}
type UpdatedDepartmentData = {
    id: string;
    data: {
        name: string
        head: string
    }
}
export const addDepartment = async (info: DepartmentData) => {
    const res = await fetch('/api/post-calls/departments/add-department', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({info}),
    });

    const {data, text, error} = await res.json()
    if (!res.ok) {
        console.error(text)
        throw new Error(error || 'Failed to add department')
    }

    return data
}
export const updateDepartmentData = async ({data, id}: UpdatedDepartmentData) => {
    const res = await fetch('/api/patch-calls/departments/update-department', {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({data, id}),
    });

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to update department')
    }

    return await res.json()
}
export const removeDepartment = async (id: string) => {
    await fetch(`/api/delete-calls/departments/${id}`, {
        method: 'DELETE',
    });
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

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to mark attendance')
    }

    return await res.json()
}
export const updateAttendance = async (data: UpdateAttendanceData) => {
    const res = await fetch('/api/patch-calls/attendance/update-attendance', {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({data}),
    });

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to edit attendance')
    }

    return await res.json()
}