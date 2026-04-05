import AuthForm from "@/app/(auth)/_components/auth-form";
import {requireNoAuth} from "@/lib/server/user-authentication";

const SignUp = async (props: PageProps<"/sign-up">) => {
    await requireNoAuth()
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
export default SignUp
