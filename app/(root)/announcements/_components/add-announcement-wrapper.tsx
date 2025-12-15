"use client"

import React from 'react'
import dynamic from "next/dynamic";


const AddAnnouncement = dynamic(() => import("./add-announcement"));

const AddAnnouncementWrapper = () => {
    return (
        <div>
            <AddAnnouncement/>
        </div>
    )
}
export default AddAnnouncementWrapper
