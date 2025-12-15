import AddAnnouncementWrapper from "./_components/add-announcement-wrapper";
import AnnouncementCards from "./_components/announcement-cards";

export default function AnnouncementsPage() {
    return (
        <div className="space-y-6">
            <AddAnnouncementWrapper/>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <AnnouncementCards/>
            </div>
        </div>
    );
}
