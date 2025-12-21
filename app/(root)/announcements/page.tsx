import AddAnnouncementWrapper from "./_components/add-announcement-wrapper";
import AnnouncementCardsWrapper from "./_components/announcement-cards-wrapper";
import {getCurrentUser} from "@/lib/server/user-authentication";

export default async function AnnouncementsPage() {
    const session = await getCurrentUser()

    return (
        <div className="space-y-6">
            <AddAnnouncementWrapper/>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <AnnouncementCardsWrapper/>
            </div>
        </div>
    );
}
