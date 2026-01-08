"use client"

import React from 'react'
import AnnouncementCards from "./announcement-cards";
import {useAnnouncementStore} from "@/lib/store/announcement-store";
import {useAuthStore} from "@/lib/store/auth-store";

const AnnouncementCardsWrapper = () => {
    const announcements = useAnnouncementStore((state) => state.announcements)
    const markAsSeen = useAnnouncementStore((state) => state.markAsSeen)
    const user_role = useAuthStore((state) => state.user?.user_role);

    return (
        <>
            {announcements.map((announcement) => (
                <AnnouncementCards
                    key={announcement.id}
                    user_role={user_role}
                    announcement={announcement}
                    markAsSeen={markAsSeen}
                />
            ))}
        </>
    )
}
export default AnnouncementCardsWrapper
