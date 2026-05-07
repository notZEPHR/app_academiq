import {OTPForm} from "./_components/otp-form";
import {requireNoAuth} from "@/lib/server/user-authentication";

const OTPPage = async (props: PageProps<"/otp">) => {

    await requireNoAuth()

    const searchParams = await props.searchParams;
    const email = searchParams.email as string;
    const invitationId = searchParams.invitationId as string;

    return (
        <main className="auth-form">
            <div className="otp-container flex items-center justify-center p-6">
                <div className="w-full max-w-xs">
                    <OTPForm email={email} invitationId={invitationId}/>
                </div>
            </div>
        </main>
    );
};
export default OTPPage;
