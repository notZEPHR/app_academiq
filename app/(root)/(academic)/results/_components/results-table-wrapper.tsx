"use client"

import dynamic from "next/dynamic";
import {Role} from "@/lib/sidebar-data";
import {useOrgStore} from "@/lib/store/organization-store";
import {ResultsPageSkeleton} from "@/components/global-skeletons";

interface ResultTableWrapperProps {
    user_role: Role
}

const ResultsTable = dynamic(() => import("./results-table"))
const ChildrenResultsTable = dynamic(() => import("./children-results-table"))

const ResultsTableWrapper = ({user_role}: ResultTableWrapperProps) => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)

    if (isOrgLoading) return (
        <ResultsPageSkeleton/>
    )
    return (
        <div>
            {user_role === "admin" || user_role === "teacher" || user_role === "secretary" ? (
                <ResultsTable/>
            ) : (
                <ChildrenResultsTable/>
            )}
        </div>
    )
}
export default ResultsTableWrapper
