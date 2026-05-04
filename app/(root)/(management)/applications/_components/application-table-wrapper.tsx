"use client"

import dynamic from "next/dynamic";
import {useOrgStore} from "@/lib/store/organization-store";
import {ApplicationPageSkeleton} from "@/components/global-skeletons";


const ApplicationTable = dynamic(() => import("./application-table"), {ssr: false})

const ApplicationTableWrapper = () => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)

    if (isOrgLoading) return (
        <ApplicationPageSkeleton/>
    )
    return (
        <div>
            <ApplicationTable/>
        </div>
    )
}
export default ApplicationTableWrapper
