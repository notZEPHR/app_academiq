import AddAnnouncementWrapper from "./_components/add-announcement-wrapper";
import AnnouncementCardsWrapper from "./_components/announcement-cards-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

export default async function AnnouncementsPage() {
    const session = await requireAuth()

    const user_role = session.user.userRole as Role
    if (user_role === "user" || user_role === null) unauthorized()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Announcements</h1>
                    <p className="text-muted-foreground">
                        {user_role === "admin" ? (
                            "Create and manage school announcements"
                        ) : (
                            "Stay up to date with the latest announcements"
                        )}
                    </p>
                </div>
                {user_role === "admin" && (
                    <AddAnnouncementWrapper/>
                )}
            </div>
            <AnnouncementCardsWrapper user_role={user_role}/>
        </div>
    );
}
