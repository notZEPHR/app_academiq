import React from 'react'
import AuthForm from "@/app/(auth)/_components/auth-form";
import {requireNoAuth} from "@/lib/server/user-authentication";

const SignIn = async () => {
    const session = await requireNoAuth()

    return (
        <main>
            <AuthForm/>
        </main>
    )
}
export default SignIn
