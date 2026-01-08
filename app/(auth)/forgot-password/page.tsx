import ForgotPasswordForm from "./_components/forget-password-form";
import {requireNoAuth} from "@/lib/server/user-authentication";

const ForgotPassword = async () => {
    const session = await requireNoAuth()

    return (
        <main>
            <div className="auth-form">
                <div className="otp-container flex items-center justify-center p-6">
                    <div className="w-full max-w-xs">
                        <ForgotPasswordForm/>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default ForgotPassword;