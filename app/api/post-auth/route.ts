import {NextRequest, NextResponse} from "next/server";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {db} from "@/drizzle";
import {invitedUser} from "@/drizzle/schema/invited-user-schema";
import {and, eq} from "drizzle-orm";
import {invitation, member, organization} from "@/drizzle/schema/auth-schema";
import {teacher} from "@/drizzle/schema/teacher-schema";
import {guardian} from "@/drizzle/schema/guardian-schema";

type UpdatedMember = Partial<typeof member.$inferInsert>

export const GET = async (req: NextRequest) => {
    const headerList = await headers()

    const session = await auth.api.getSession({
        headers: headerList
    })

    const {searchParams} = new URL(req.url);
    const rawInvitationId = searchParams.get("invitationId")
    const invitationId =
        rawInvitationId &&
        rawInvitationId !== "undefined" &&
        rawInvitationId !== "null"
            ? rawInvitationId
            : null

    if (!session) {
        if (invitationId) {
            return NextResponse.redirect(new URL(`/sign-in?${searchParams.toString()}`, req.url))
        }

        return NextResponse.redirect(new URL("/sign-in", req.url))
    }
    const userId = session.user.id
    const email = session.user.email

    try {
        if (invitationId) {
            const [invite] = await db
                .select()
                .from(invitation)
                .where(eq(invitation.id, invitationId))
                .limit(1)

            if (!invite) {
                throw new Error("Invitation not found")
            }

            if (invite.email !== email) {
                throw new Error("Invitation does not belong to this user")
            }

            if (invite.expiresAt && new Date(invite.expiresAt) < new Date()) {
                throw new Error("Invitation has expired")
            }

            const data = await auth.api.acceptInvitation({
                body: {invitationId: invitationId},
                headers: headerList,
            })

            if (!data?.member?.userId) {
                throw new Error("Invitation not accepted")
            }

            const [inviteRes] = await db
                .select({
                    organizationId: invitedUser.organizationId,
                    organizationSlug: organization.slug,
                    userRole: invitedUser.userRole,
                })
                .from(invitedUser)
                .innerJoin(organization, eq(organization.id, invitedUser.organizationId))
                .where(eq(invitedUser.invitationId, invitationId))

            if (!inviteRes) {
                throw new Error("Invitation not found")
            }
            const userRole = inviteRes.userRole
            const organizationId = inviteRes.organizationId
            const organizationSlug = inviteRes.organizationSlug

            await auth.api.setActiveOrganization({
                body: {
                    organizationId,
                    organizationSlug,
                },
                headers: headerList
            })

            const updatedMember: UpdatedMember = {
                userRole,
            }

            await db
                .update(member)
                .set(updatedMember)
                .where(
                    and(
                        eq(member.organizationId, organizationId),
                        eq(member.userId, userId),
                    )
                )

            if (userRole === "teacher") {
                await db
                    .update(teacher)
                    .set({
                        userId,
                        status: "active",
                        archived: false,
                    })
            } else if (userRole === "parent") {
                await db
                    .update(guardian)
                    .set({
                        userId,
                        archived: false,
                    })
            }

            return NextResponse.redirect(new URL("/", req.url))
        }

        const memberships = await db
            .select()
            .from(member)
            .where(eq(member.userId, userId))

        if (memberships.length === 0) {
            return NextResponse.redirect(new URL("/onboarding", req.url))
        }

        return NextResponse.redirect(new URL("/", req.url))
    } catch (error) {
        console.error(error)
        return NextResponse.redirect(new URL("/sign-in", req.url))
    }
}