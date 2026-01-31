import {auth} from "@/lib/auth/auth";
import {headers} from "next/headers";

export const apiAuthentication = async () => {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    if (!session) {
        throw new Error("Unauthorized")
    }

    return session;
}