import React from "react";
import ResetPasswordForm from "./_components/reset-password-form";

const ResetPassword = () => {
    return (
        <main>
            <div className="auth-form">
                <div className="otp-container flex items-center justify-center p-6">
                    <div className="w-full max-w-xs">
                        <ResetPasswordForm/>
                    </div>
                </div>
            </div>
        </main>
    );
};
export default ResetPassword;
