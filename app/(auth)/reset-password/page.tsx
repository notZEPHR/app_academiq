import React from "react";
import ResetPasswordForm from "./_components/reset-password-form";
import {requireNoAuth} from "@/lib/server/user-authentication";

const ResetPassword = async (props: PageProps<"/reset-password">) => {
    const session = await requireNoAuth()

    const one = await props.searchParams;
    const token = one.token as string;

    return (
        <main>
            <div className="auth-form">
                <div className="otp-container flex items-center justify-center p-6">
                    <div className="w-full max-w-xs">
                        <ResetPasswordForm token={token}/>
                    </div>
                </div>
            </div>
        </main>
    );
};
export default ResetPassword;
