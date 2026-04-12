import {betterAuth} from "better-auth";
import {drizzleAdapter} from "better-auth/adapters/drizzle";
import {db} from "@/drizzle";
import {nextCookies} from "better-auth/next-js";
import {admin, emailOTP, organization, twoFactor} from "better-auth/plugins";
import {sendVerificationOTP} from "@/lib/emails/send-verification-otp";
import {sendPasswordResetEmail} from "@/lib/emails/send-reset-password";
import {createAuthMiddleware} from "better-auth/api"
import {sendWelcomeEmail} from "@/lib/emails/welcome-email";
import {sendEmailChangeConfirmation} from "@/lib/emails/send-email-change-confirmation";
import {passkey} from "@better-auth/passkey"
import {sendOrganizationInviteEmail} from "@/lib/emails/send-organization-invite-email";
import {member} from "@/drizzle/schema";
import {desc, eq} from "drizzle-orm";

export const auth = betterAuth({
    appName: "Academiq",
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
        sendResetPassword: async ({user, url}) => {
            await sendPasswordResetEmail({user, url})
        }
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
        facebook: {
            clientId: process.env.FACEBOOK_CLIENT_ID as string,
            clientSecret: process.env.FACEBOOK_CLIENT_SECRET as string,
            scope: ["email", "public_profile"],
            fields: ["gender"]
        },
    },
    session: {
        expiresIn: 24 * 60 * 60,
        updateAge: 60 * 60,
        cookieCache: {
            enabled: true,
            maxAge: 60,
        }
    },
    user: {
        changeEmail: {
            enabled: true,
            sendChangeEmailConfirmation: async ({user, newEmail, url, token}) => {
                await sendEmailChangeConfirmation({user, newEmail, url, token})
            }
        },
        additionalFields: {
            gender: {
                type: "string",
                required: true,
            },
            phone: {
                type: "string",
                required: false,
            }
        }
    },
    database: drizzleAdapter(db, {
        provider: "pg"
    }),
    hooks: {
        after: createAuthMiddleware(async ctx => {
            if (ctx.path.startsWith("/sign-up")) {
                const user = ctx.context.newSession?.user ?? {
                    name: ctx.body.name,
                    email: ctx.body.email
                };
                if (user !== null) {
                    await sendWelcomeEmail({user})
                }
            }
        })
    },
    databaseHooks: {
        session: {
            create: {
                before: async userSession => {
                    const membership = await db.query.member.findFirst({
                        where: eq(member.userId, userSession.userId),
                        orderBy: desc(member.createdAt),
                        columns: {organizationId: true}
                    })

                    return {
                        data: {...userSession, activeOrganizationId: membership?.organizationId},
                    }
                }
            }
        }
    },
    plugins: [
        organization({
            schema: {
                organization: {
                    additionalFields: {
                        email: {
                            type: "string",
                            input: true,
                            required: true
                        },
                        address: {
                            type: "string",
                            input: true,
                            required: true
                        },
                        region: {
                            type: "string",
                            input: true,
                            required: true
                        },
                    }
                },
                member: {
                    additionalFields: {
                        userRole: {
                            type: "string",
                            input: true,
                            required: false
                        },
                    }
                },
            },
            // sendInvitationEmail: async ({email, organization, inviter, invitation}) => {
            sendInvitationEmail: async (data) => {
                await sendOrganizationInviteEmail({
                    email: data.email,
                    organization: data.organization,
                    inviter: data.inviter.user,
                    invitation: data.invitation,
                })
            }
        }),
        admin({
            defaultRole: "admin",
        }),
        emailOTP({
            async sendVerificationOTP({email, otp, type}) {
                if (type === "email-verification") {
                    await sendVerificationOTP({
                        email,
                        otp,
                    })
                }
            },
            sendVerificationOnSignUp: true,
        }),
        twoFactor(),
        passkey(),
        nextCookies()
    ]
});