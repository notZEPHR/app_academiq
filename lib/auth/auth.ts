import {betterAuth} from "better-auth";
import {drizzleAdapter} from "better-auth/adapters/drizzle";
import {db} from "@/drizzle";
import {nextCookies} from "better-auth/next-js";
import {emailOTP} from "better-auth/plugins";
import {sendVerificationOTP} from "@/lib/emails/send-verification-otp";

export const auth = betterAuth({
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
    },
    emailVerification: {
        autoSignInAfterVerification: true,
    },
    baseURL: process.env.BETTER_AUTH_URL,
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string
        },
        linkedin: {
            clientId: process.env.LINKEDIN_CLIENT_ID as string,
            clientSecret: process.env.LINKEDIN_PRIMARY_CLIENT_SECRET as string
        },
        // facebook: {},
    },
    session: {
        cookieCache: {
            enabled: true,
            maxAge: 60,
        }
    },
    user: {
        additionalFields: {
            phone: {
                type: "string",
                required: false,
            },
            gender: {
                type: "string",
                required: false,
            },
            role: {
                type: "string",
                required: false,
            }
        }
    },
    database: drizzleAdapter(db, {
        provider: "pg"
    }),
    plugins: [
        emailOTP({
            async sendVerificationOTP({email, otp}) {
                await sendVerificationOTP({
                    email,
                    otp
                })
            },
            sendVerificationOnSignUp: true,
        }),
        nextCookies()
    ]
});