"use client"

import React, {useEffect} from 'react'
import dynamic from "next/dynamic";
import {useAnnouncementStore} from "@/lib/store/announcement-store";

interface WrapperProps {
    announcementNumber: number;
}

const AddAnnouncement = dynamic(() => import("./add-announcement"));

const AddAnnouncementWrapper = ({announcementNumber}: WrapperProps) => {
    const setAnnouncements = useAnnouncementStore((state) => state.setAnnouncements)

    useEffect(() => {
        setAnnouncements(announcementNumber || null);
    }, [announcementNumber, setAnnouncements]);

    return (
        <div>
            <AddAnnouncement/>
        </div>
    )
}
export default AddAnnouncementWrapper
