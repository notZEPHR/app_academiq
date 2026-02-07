import {authClient} from "@/lib/auth/auth-client";
import {Grade} from "@/types/utils";
import {z} from "zod";
import {PasskeySchema, twoFactorAuthSchema, updatePasswordSchema} from "@/lib/formSchemas";

type updatePasswordInput = z.infer<typeof updatePasswordSchema>
type addPasskey = z.infer<typeof PasskeySchema>
type twoFactorAuth = z.infer<typeof twoFactorAuthSchema>

export const getUserFromSession = async () => {
    const {data: session} = await authClient.getSession()
    const user = session?.user

    if (!user) return null

    return user ?? null
}

export const getAllUserSessions = async () => {
    const {data: sessions} = await authClient.listSessions()
    return sessions ?? []
}

export const getUserAccounts = async () => {
    const {data: accounts} = await authClient.listAccounts()
    return accounts ?? []
}

export const getUserPasskeys = async () => {
    const {data: passkeys} = await authClient.passkey.listUserPasskeys()
    return passkeys ?? []
}

export const getUserOrganizations = async () => {
    const {data: organizations} = await authClient.organization.list()
    return organizations ?? []
}

export const getUserInvitations = async () => {
    const {data: invitations} = await authClient.organization.listUserInvitations()
    return invitations ?? []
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

        const dbRes = await fetch("api/post-calls/user/update-user-image", {
            method: "POST",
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

type StudentData = {
    name: string;
    gender?: string;
    dateOfBirth: string;
    admissionNumber: string;
    enrollmentDate: string;
    status: string;
    image?: File | null | undefined;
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

    const res = await fetch("/api/post-calls/student/update-student-data", {
        method: "POST",
        body: formData
    })

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to update user image')
    }

    return await res.json()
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

export const removeStudentImage = async (id: string) => {
    const res = await fetch("/api/delete-calls/student/remove-student-image", {
        method: "DELETE",
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({id})
    })
    if (!res.ok) {
        throw new Error('Failed to remove user image')
    }
    return res.json()
}

type SubjectData = {
    id: string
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

    const res = await fetch('/api/post-calls/subjects/update-subject', {
        method: 'PATCH',
        body: formData,
    });

    if (!res.ok) {
        console.error(await res.text())
        throw new Error('Failed to update subject')
    }

    return await res.json()
}