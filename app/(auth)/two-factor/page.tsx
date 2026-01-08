import React from 'react'
import {requireNoAuth} from "@/lib/server/user-authentication";
import TwoFactorForm from "@/app/(auth)/_components/two-factor-form";

const TwoFactorAuth = async () => {
    const session = await requireNoAuth()

    return (
        <main className="">
            {/*<main className="auth-form">*/}
            {/*    <div className="otp-container flex items-center justify-center p-6">*/}
            {/*        <div className="w-full max-w-xs">*/}
            {/*            <TwoFactorInput/>*/}
            {/*        </div>*/}
            {/*    </div>*/}
            <TwoFactorForm/>
        </main>
    )
}
export default TwoFactorAuth
