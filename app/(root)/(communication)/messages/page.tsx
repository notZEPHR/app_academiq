import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import MessageBlock from "./_components/message-block";
import SendMessage from "./_components/send-message";


export default async function MessagesPage() {
    const {session, role} = await requireAuth()
    const userId = session.user.id

    const user_role = role as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <div className="space-y-4 sm:space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Messages
                    </h1>
                    <p className="text-muted-foreground">
                        {role === "admin" ? (
                            "Communicate with teachers, students, and parents"
                        ) : (
                            "Receive personal messages from the school administration"
                        )}
                    </p>
                </div>
                {role === "admin" && (
                    <SendMessage/>
                )}
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
                <MessageBlock userId={userId}/>
            </div>
        </div>
    );
}
