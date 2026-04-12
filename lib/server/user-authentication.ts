"use server"

import {redirect} from "next/navigation";
import {headers} from "next/headers";
import {auth} from "@/lib/auth/auth";
import {db} from "@/drizzle";
import {member} from "@/drizzle/schema/auth-schema";
import {and, eq} from "drizzle-orm";

export const requireAuth = async (url?: string) => {
    const headersList = await headers();
    const session = await auth.api.getSession({
        headers: headersList
    })

    if (!session && url) {
        const parsedUrl = new URL(url);
        const params = parsedUrl.searchParams
        if (params.has("invite")) {
            redirect(`/sign-in?redirectTo=${encodeURIComponent(url)}`);
        }
    }

    if (!session) redirect("/sign-in");

    // const userEmail = session?.user.email;
    const userId = session?.user.id;
    const organizationId = session.session.activeOrganizationId

    // const invitationsResponse = await auth.api.listUserInvitations({
    //     headers: headersList,
    //     query: {email: userEmail},
    // })
    //
    // const invitations = Array.isArray(invitationsResponse)
    //     ? invitationsResponse
    //     : ((invitationsResponse as any)?.data || (invitationsResponse as any)?.invitations || []);
    //
    // const pendingInvitations = invitations.filter((invitation: any) => invitation.status === "pending")

    if (!organizationId) {
        return redirect("/onboarding/no-organization");
    }

    const [userRes] = await db
        .select({userRole: member.userRole})
        .from(member)
        .where(
            and(
                eq(member.organizationId, organizationId),
                eq(member.userId, userId)
            )
        )

    const role = userRes?.userRole ?? "user"

    return {session, role};
}


export const requireNoAuth = async () => {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (session) redirect("/");

    return session;
}