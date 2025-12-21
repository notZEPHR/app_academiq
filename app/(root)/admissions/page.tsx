import AdmissionTableWrapper from "./_components/admission-table-wrapper";
import {getCurrentUser} from "@/lib/server/user-authentication";


export default async function AdmissionsPage() {
    const session = await getCurrentUser()

    return (
        <div className="space-y-6">
            <AdmissionTableWrapper/>
        </div>
    );
}
