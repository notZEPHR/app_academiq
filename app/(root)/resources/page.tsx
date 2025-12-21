import {Resource} from "@/types/utils";
import ResourceCards from "./_components/resource-cards";
import UploadResourceWrapper from "@/app/(root)/resources/_components/upload-resource-wrapper";
import {getCurrentUser} from "@/lib/server/user-authentication";

const resources: Resource[] = [
    {
        id: "1",
        name: "Mathematics Textbook",
        type: "PDF",
        size: "2.5 MB",
        category: "Textbook",
        uploadDate: "2024-01-15",
    },
    {
        id: "2",
        name: "Science Lab Manual",
        type: "PDF",
        size: "1.8 MB",
        category: "Manual",
        uploadDate: "2024-01-20",
    },
    {
        id: "3",
        name: "English Grammar Guide",
        type: "PDF",
        size: "3.2 MB",
        category: "Guide",
        uploadDate: "2024-02-01",
    },
];

export default async function ResourcesPage() {
    const session = await getCurrentUser()

    return (
        <div className="space-y-6">
            <UploadResourceWrapper/>
            <ResourceCards resources={resources}/>
        </div>
    );
}
