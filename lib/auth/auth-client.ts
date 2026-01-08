import {createAuthClient} from "better-auth/react"
import {
    adminClient,
    emailOTPClient,
    inferAdditionalFields,
    inferOrgAdditionalFields,
    organizationClient,
    twoFactorClient
} from "better-auth/client/plugins";
import {auth} from "@/lib/auth/auth";
import {passkeyClient} from "@better-auth/passkey/client"


export const authClient = createAuthClient({
    plugins: [
        inferAdditionalFields<typeof auth>(),
        organizationClient({
            schema: inferOrgAdditionalFields<typeof auth>()
        }),
        adminClient(),
        emailOTPClient(),
        adminClient(),
        twoFactorClient({
            onTwoFactorRedirect: () => {
                window.location.href = "/two-factor";
            }
        }),
        passkeyClient()
    ],
    baseURL: process.env.BASE_URL,
})