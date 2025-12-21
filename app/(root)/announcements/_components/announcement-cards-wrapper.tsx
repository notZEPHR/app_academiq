"use client"

import React from 'react'
import AnnouncementCards from "./announcement-cards";
import {useAnnouncementStore} from "@/lib/store/announcement-store";

const AnnouncementCardsWrapper = () => {
    const announcements = useAnnouncementStore((state) => state.announcements)
    const markAsSeen = useAnnouncementStore((state) => state.markAsSeen)

    return (
        <>
            {announcements.map((announcement) => (
                <AnnouncementCards
                    key={announcement.id}
                    announcement={announcement}
                    markAsSeen={markAsSeen}
                />
            ))}
        </>
    )
}
export default AnnouncementCardsWrapper
