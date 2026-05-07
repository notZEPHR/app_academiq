"use client"

import AnnouncementCards from "./announcement-cards";
import {Role} from "@/lib/sidebar-data";
import {useQuery} from "@tanstack/react-query";
import {getAllAnnouncements} from "@/lib/actions/db-queries";
import {AnnouncementsSkeleton} from "@/components/global-skeletons";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import EditAnnouncementForm from "@/app/(root)/(communication)/announcements/_components/edit-announcement-form";
import {useAnnouncementStore} from "@/lib/store/announcement-store";
import {useOrgStore} from "@/lib/store/organization-store";
import {useOrganization} from "@/components/providers/organization-provider";

const AnnouncementCardsWrapper = ({user_role}: { user_role: Role }) => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)
    const open = useAnnouncementStore(s => s.open);
    const closeDialog = useAnnouncementStore(s => s.closeDialog);
    const selectedAnnouncement = useAnnouncementStore(s => s.announcement);
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id
    const {data: allAnnouncements, isLoading: loadingAnnouncements} = useQuery({
        queryKey: ['all-announcements', orgId],
        queryFn: getAllAnnouncements,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const announcements = allAnnouncements ?? []

    if (loadingAnnouncements || isOrgLoading) {
        return <AnnouncementsSkeleton/>
    }

    if (!announcements || announcements.length === 0) {
        return (
            <div className="flex item-center justify-center py-20">
                <p className="text-muted-foreground">
                    No announcements found. Please refresh the page or try again later.
                </p>
            </div>
        )
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {announcements.map((announcement) => (
                <AnnouncementCards
                    key={announcement.id}
                    announcement={announcement}
                    user_role={user_role}
                />
            ))}

            <Dialog open={open} onOpenChange={(isOpen) => {
                if (!isOpen) closeDialog();
            }}>
                <DialogContent className="w-[95vw] sm:max-w-2xl">
                    <DialogHeader className="px-6 pt-6">
                        <DialogTitle className="text-3xl">Edit Announcement</DialogTitle>
                        <DialogDescription>
                            Update announcement information. Changes reflect immediately on
                            the page.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedAnnouncement && (
                        <EditAnnouncementForm
                            initialData={selectedAnnouncement}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
export default AnnouncementCardsWrapper
