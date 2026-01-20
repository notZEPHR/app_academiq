import {authClient} from "@/lib/auth/auth-client";
import {User} from "@/types/utils";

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