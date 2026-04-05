"use client"

import dynamic from "next/dynamic";


const AddAnnouncement = dynamic(() => import("./add-announcement"), {ssr: false});

const AddAnnouncementWrapper = () => {
    return (
        <div>
            <AddAnnouncement/>
        </div>
    )
}
export default AddAnnouncementWrapper
