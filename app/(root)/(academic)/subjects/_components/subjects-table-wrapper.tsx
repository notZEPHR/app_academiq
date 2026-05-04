import dynamic from "next/dynamic";
import {useOrgStore} from "@/lib/store/organization-store";
import {SubjectPageSkeleton} from "@/components/global-skeletons";

const SubjectsTable = dynamic(() => import("./subjects-table"), {ssr: false})

const SubjectsTableWrapper = () => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)

    if (isOrgLoading) return (
        <SubjectPageSkeleton/>
    )
    return (
        <div>
            <SubjectsTable/>
        </div>
    )
}
export default SubjectsTableWrapper
