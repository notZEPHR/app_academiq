import AddAnnouncementWrapper from "./_components/add-announcement-wrapper";
import {Announcement} from "@/types/utils";
import AnnouncementCards from "./_components/announcement-cards";
import {mockAnnouncements} from "@/lib/utils";

const announcementsLists: Announcement[] = mockAnnouncements()

export default function AnnouncementsPage() {
    const totalAnnouncements = announcementsLists.length;
    return (
        <div className="space-y-6">
            <AddAnnouncementWrapper announcementNumber={totalAnnouncements}/>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {announcementsLists.map((announcementItem) => (
                    <AnnouncementCards key={announcementItem.id} announcementItem={announcementItem}/>
                ))}
            </div>
        </div>
    );
}
