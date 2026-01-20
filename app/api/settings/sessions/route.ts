import {apiAuthentication} from "@/lib/server/api-authentication";
import {headers} from "next/headers";
import {NextResponse} from "next/server";
import {auth} from "@/lib/auth/auth";

export const GET = async () => {
    const session = await apiAuthentication();
    if (session instanceof NextResponse) return session;

    const sessions = await auth.api.listSessions({
        headers: await headers()
    })

    return NextResponse.json(sessions);
}