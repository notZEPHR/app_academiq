import {OTPForm} from "./_components/otp-form";
import {requireNoAuth} from "@/lib/server/user-authentication";

const OTPPage = async (props: PageProps<"/otp">) => {

    await requireNoAuth()

    const url = await props.searchParams;
    const email = url.email as string;
    const redirectTo = url.redirectTo as string;

    return (
        <main className="auth-form">
            <div className="otp-container flex items-center justify-center p-6">
                <div className="w-full max-w-xs">
                    <OTPForm email={email} redirectTo={redirectTo}/>
                </div>
            </div>
        </main>
    );
};
export default OTPPage;
