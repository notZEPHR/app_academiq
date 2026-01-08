import AddAnnouncementWrapper from "./_components/add-announcement-wrapper";
import AnnouncementCardsWrapper from "./_components/announcement-cards-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

export default async function AnnouncementsPage() {
    const session = await requireAuth()

    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Announcements</h1>
                    <p className="text-muted-foreground">
                        {role === "admin" ? (
                            "Create and manage school announcements"
                        ) : (
                            "Stay up to date with the latest announcements"
                        )}
                    </p>
                </div>
                {role === "admin" && (
                    <AddAnnouncementWrapper/>
                )}
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <AnnouncementCardsWrapper/>
            </div>
        </div>
    );
}
