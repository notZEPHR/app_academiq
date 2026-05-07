"use client"

import {useQuery} from "@tanstack/react-query";
import {getAllClasses, getChildClasses} from "@/lib/actions/db-queries";
import {Role} from "@/lib/sidebar-data";
import ClassCards from "./class-cards";
import {ClassesSkeleton} from "@/components/global-skeletons";
import EditClassForm from "./edit-class-form";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {useClassStore} from "@/lib/store/class-store";
import {useOrgStore} from "@/lib/store/organization-store";
import {useOrganization} from "@/components/providers/organization-provider";


const ClassCardsWrapper = ({user_role}: { user_role: Role }) => {
    const {activeOrganization} = useOrganization()
    const open = useClassStore(s => s.open);
    const closeDialog = useClassStore(s => s.closeDialog);
    const selectedClass = useClassStore(s => s.class);
    const isOrgLoading = useOrgStore((state) => state.isLoading)

    const isAdmin = user_role === "admin" || user_role === "secretary";
    const isParent = user_role === "parent";

    const orgId = activeOrganization?.id
    
    const {data: allClasses, isLoading: loadingAllClasses} = useQuery({
        queryKey: ['all-classes', orgId],
        queryFn: getAllClasses,
        enabled: isAdmin && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    });


    const {data: childrenClasses, isLoading: loadingChildrenClasses} = useQuery({
        queryKey: ['all-classes', orgId, 'child-classes'],
        queryFn: getChildClasses,
        enabled: isParent && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    });

    const data = isAdmin ? allClasses : childrenClasses;
    const isLoading = isAdmin ? loadingAllClasses : loadingChildrenClasses;

    if (isLoading || isOrgLoading) {
        return <ClassesSkeleton/>
    }

    if (!data || data.length === 0) {
        return (
            <div className="flex item-center justify-center py-20">
                <p className="text-muted-foreground">
                    No classes found. Please refresh the page or try again later.
                </p>
            </div>
        )
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.map((classItem) => (
                <ClassCards
                    key={classItem.id}
                    classItem={classItem}
                    user_role={user_role}
                />
            ))}

            <Dialog open={open} onOpenChange={(isOpen) => {
                if (!isOpen) closeDialog();
            }}>
                <DialogContent className="w-[95vw] sm:max-w-2xl">
                    <DialogHeader className="px-6 pt-6">
                        <DialogTitle className="text-3xl">Edit Class</DialogTitle>
                        <DialogDescription>
                            Update class information. Changes reflect immediately on
                            the page.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedClass && (
                        <EditClassForm
                            initialData={selectedClass}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
export default ClassCardsWrapper
