'use client'

import {Button} from "@/components/ui/button";
import {authClient} from "@/lib/auth/auth-client";
import {toast} from "sonner";
import {useState} from "react";
import CustomLoader from "@/components/custom-loader";

const SetAccountPassword = ({email}: { email?: string }) => {
    const [loading, setLoading] = useState(false)
    const handleSetPassword = () => {
        setLoading(true)
        if (!email) {
            return toast.error("Email is required")
        }
        authClient.requestPasswordReset({
            email,
            redirectTo: "/auth/reset-password",
        }, {
            onError: (error) => {
                console.error("Error sending password reset email:", error);
                toast.error("An unexpected error occurred. Please try again.");
                setLoading(false)
            },
            onSuccess: () => {
                toast.success("Password reset email sent, Please check your inbox");
                setLoading(false)
            }
        })
    }
    return (
        <Button
            onClick={handleSetPassword}
            className="cursor-pointer"
            disabled={loading}
        >
            {loading ? (
                <>
                    <CustomLoader/>&nbsp;Requesting...
                </>
            ) : "Set Account Password"}
        </Button>
    )
}
export default SetAccountPassword
