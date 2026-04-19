import {requireAuth} from "@/lib/server/user-authentication";
import {unauthorized} from "next/dist/client/components/unauthorized";
import {Role} from "@/lib/sidebar-data";
import ChildCardsWrapper from "@/app/(root)/(management)/children/_components/child-cards-wrapper";

const ChildrenPage = async () => {
    const {role} = await requireAuth()

    const user_role = role as Role
    if (user_role !== "parent" || user_role === null) unauthorized()

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Children</h1>
                <p className="text-muted-foreground">
                    View information about your children
                </p>
            </div>
            <ChildCardsWrapper/>
        </div>
    )
}
export default ChildrenPage
