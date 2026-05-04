import dynamic from "next/dynamic";
import {useOrgStore} from "@/lib/store/organization-store";
import {SubjectPageSkeleton} from "@/components/global-skeletons";

const ChildSubjectTable = dynamic(() => import("./child-subjects-table"), {ssr: false})

const ChildSubjectTableWrapper = () => {
    const isOrgLoading = useOrgStore((state) => state.isLoading)

    if (isOrgLoading) return (
        <SubjectPageSkeleton/>
    )
    return (
        <div>
            <ChildSubjectTable/>
        </div>
    )
}
export default ChildSubjectTableWrapper
