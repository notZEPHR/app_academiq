import {createAuthClient} from "better-auth/react"
import {adminClient, emailOTPClient, inferAdditionalFields} from "better-auth/client/plugins";
import {auth} from "@/lib/auth/auth";

export const authClient = createAuthClient({
    plugins: [
        inferAdditionalFields<typeof auth>(),
        emailOTPClient(),
        adminClient(),
    ],
    baseURL: process.env.BASE_URL,
})