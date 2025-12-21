import SendMessageWrapper from "./_components/send-message-wrapper";
import MessageBlock from "./_components/message-block";
import {getCurrentUser} from "@/lib/server/user-authentication";


export default async function MessagesPage() {
    const session = await getCurrentUser()

    return (
        <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
            <SendMessageWrapper/>
            <div className="grid gap-4 lg:grid-cols-3">
                <MessageBlock/>
            </div>
        </div>
    );
}
