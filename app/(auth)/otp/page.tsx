import React from "react";
import {OTPForm} from "./_components/otp-form";
import {requireNoAuth} from "@/lib/server/user-authentication";

const OTPPage = async (props: PageProps<"/otp">) => {

    const session = await requireNoAuth()

    const one = await props.searchParams;
    const email = one.email as string;

    return (
        <main className="auth-form">
            <div className="otp-container flex items-center justify-center p-6">
                <div className="w-full max-w-xs">
                    <OTPForm email={email}/>
                </div>
            </div>
        </main>
    );
};
export default OTPPage;
