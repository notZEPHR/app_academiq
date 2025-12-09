import React from 'react'
import TwoFactorInput from "@/app/(auth)/two-factor/_components/two-factor-input";

const TwoFactorAuth = () => {
    return (
        <main className="auth-form">
            <div className="otp-container flex items-center justify-center p-6">
                <div className="w-full max-w-xs">
                    <TwoFactorInput/>
                </div>
            </div>
        </main>
    )
}
export default TwoFactorAuth
