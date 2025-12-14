import {useEffect} from 'react'
import {useAnnouncementStore} from "@/lib/store/announcement-store";
import {mockAnnouncements} from "@/lib/utils";

interface AnnouncementInitProps {
    children?: React.ReactNode;
}

const AnnouncementInit = ({children}: AnnouncementInitProps) => {
    const setAnnouncements = useAnnouncementStore((state) => state.setAnnouncements)

    useEffect(() => {
        const announcements = mockAnnouncements().length
        setAnnouncements(announcements || null)
    }, [setAnnouncements])
    return (
        <>
            {children}
        </>
    )
}
export default AnnouncementInit
