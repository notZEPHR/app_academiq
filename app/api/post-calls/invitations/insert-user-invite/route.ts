import {apiAuthentication} from "@/lib/server/api-authentication";
import {NextResponse} from "next/server";
import {db} from "@/drizzle";
import {recentActivity} from "@/drizzle/schema/recent-activities-schema";
import {AddInviteSchema} from "@/lib/formSchemas";
import {invitedUser} from "@/drizzle/schema/invited-user-schema";
import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";

type InvitedUser = typeof invitedUser.$inferInsert

export const POST = async (req: Request) => {
    const headerList = await headers()
    const session = await apiAuthentication();
    if (!session?.user) {
        return NextResponse.json({success: false, error: "User not found"}, {status: 400})
    }

    const userId = session.session.userId;

    const organizationId = session.session.activeOrganizationId

    if (!organizationId) {
        return NextResponse.json({success: false, error: "No active organization"}, {status: 400})
    }

    const body = await req.json()

    const {values} = body

    const parsed = AddInviteSchema.safeParse(values)

    if (!parsed.success) {
        return NextResponse.json({success: false, error: "An error has occurred"}, {status: 400})
    }

    const {email, userOrganizationId, user_role} = parsed.data

    if (!email || !userOrganizationId || !user_role) {
        return NextResponse.json({success: false, error: "Missing required fields"}, {status: 400})
    }

    let invitationId: string | undefined = undefined

    try {
        const data = await auth.api.createInvitation({
            body: {
                email,
                role: "member",
                organizationId: userOrganizationId,
            },
            headers: headerList
        })

        if (!data?.id) {
            return NextResponse.json({success: false, error: "Failed to send invite"})
        }

        invitationId = data.id
    } catch (error: any) {
        console.error("Create invitation failed", error)
        return NextResponse.json({success: false, error: "Failed to send invite"}, {status: 500})
    }

    try {
        await db.transaction(async (tx) => {
            if (!invitationId) {
                throw new Error("Invitation ID missing")
            }

            const newInvitedUser: InvitedUser = {
                organizationId: userOrganizationId,
                invitationId,
                email,
                userRole: user_role,
            }
            await tx
                .insert(invitedUser)
                .values(newInvitedUser)

            await tx
                .insert(recentActivity)
                .values({
                    organizationId,
                    userId,
                    title: `Email sent to ${email}`,
                    type: "invite.sent"
                })
        });

        return NextResponse.json({success: true});
    } catch (error: any) {
        console.error("Error sending invite:", error);
        try {
            if (invitationId) {
                await auth.api.cancelInvitation({
                    body: {invitationId},
                    headers: headerList
                })
            }
        } catch (cancelError) {
            console.error("CRITICAL: Failed to rollback invitation:", cancelError);
        }
        return NextResponse.json({
            success: false,
            error: error.message || "Failed to persist invitation"
        }, {status: 500});
    }
}
