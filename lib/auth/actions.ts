'use server'

import {auth} from "./auth"


export const verifyOTP = async (formData: FormData, email: string) => {
    const otp = formData.get('otp') as string
    return await auth.api.verifyEmailOTP({
        body: {
            email,
            otp
        }
    })
}