'use server'

import {auth} from "./auth"
import {headers} from "next/headers";


export const verifyOTP = async (formData: FormData, email: string) => {
    const otp = formData.get('otp') as string

    return await auth.api.verifyEmailOTP({
        body: {
            email,
            otp
        },
        headers: await headers()
    })
}

export const verify2FA = async (formData: FormData) => {
    const code = formData.get('code') as string
    return await auth.api.verifyTOTP({
        body: {
            code,
            trustDevice: false
        },
        headers: await headers()
    })
}

export const verifyCodes = async (formData: FormData) => {
    const code = formData.get('backup_code') as string
    return await auth.api.verifyBackupCode({
        body: {
            code,
        },
        headers: await headers()
    })
}

export const checkUser = async (email: string) => {
    const users = await auth.api.listUsers({
        query: {
            searchValue: email,
            searchField: "email",
        },
        headers: await headers()
    })

    return {user: users.users[0], exists: users.total > 0}
}