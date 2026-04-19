import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";
import {db} from "@/drizzle";
import {member} from "@/drizzle/schema/auth-schema";
import {and, eq} from "drizzle-orm";

export const apiAuthentication = async () => {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    if (!session) {
        throw new Error("Unauthorized")
    }

    const userId = session.user.id;
    if (!userId) {
        throw new Error("User ID not found")
    }

    const organizationId = session.session.activeOrganizationId
    if (!organizationId) {
        throw new Error("Organization ID not found")
    }

    const [res] = await db
        .select({role: member.userRole})
        .from(member)
        .where(
            and(
                eq(member.organizationId, organizationId),
                eq(member.userId, userId)
            )
        )

    if (!res) {
        throw new Error("User not found in the organization")
    }

    const role = res.role

    if (!role) {
        throw new Error("User role not found")
    }

    return {session, role, userId, organizationId};
}