"use client"

import dynamic from "next/dynamic";
import {Role} from "@/lib/sidebar-data";

const ResourceTable = dynamic(() => import("./resource-table"), {ssr: false})

const ResourceTableWrapper = ({role}: { role: Role }) => {
    return (
        <div>
            <ResourceTable role={role}/>
        </div>
    )
}
export default ResourceTableWrapper
