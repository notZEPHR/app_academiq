import React from 'react'
import AuthForm from "@/app/(auth)/_components/auth-form";
import {requireNoAuth} from "@/lib/server/user-authentication";

const SignIn = async (props: PageProps<"/sign-in">) => {
    const session = await requireNoAuth()
    const url = await props.searchParams;
    const redirectTo = url.redirectTo as string;

    return (
        <main>
            <AuthForm
                redirectTo={redirectTo}
            />
        </main>
    )
}
export default SignIn
