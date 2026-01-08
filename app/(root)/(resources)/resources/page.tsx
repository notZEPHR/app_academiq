import {Resource} from "@/types/utils";
import ResourceCards from "./_components/resource-cards";
import UploadResourceWrapper from "./_components/upload-resource-wrapper";
import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";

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
    const session = await requireAuth()

    const role = session.user.userRole as Role
    if (role === "user" || role === null) unauthorized()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Resources Library
                    </h1>
                    <p className="text-muted-foreground">
                        {(role === "admin" || role === "secretary") ? (
                            "Manage educational resources and materials"
                        ) : (
                            "Get access to school resources with ease"
                        )}
                    </p>
                </div>
                {(role === "admin" || role === "secretary") && (
                    <UploadResourceWrapper/>
                )}
            </div>
            <ResourceCards resources={resources}/>
        </div>
    );
}
