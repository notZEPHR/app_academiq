import {authClient} from "@/lib/auth/auth-client";
import {Grade, User} from "@/types/utils";
import {z} from "zod";
import {PasskeySchema, twoFactorAuthSchema, updatePasswordSchema} from "@/lib/formSchemas";

type updatePasswordInput = z.infer<typeof updatePasswordSchema>
type addPasskey = z.infer<typeof PasskeySchema>
type twoFactorAuth = z.infer<typeof twoFactorAuthSchema>

export const getUserFromSession = async () => {
    const {data: session} = await authClient.getSession()
    const user = session?.user as User;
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