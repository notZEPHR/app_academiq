"use client"

import {useQuery} from "@tanstack/react-query";
import {getAllChildren} from "@/lib/actions/db-queries";
import {ChildrenSkeleton} from "@/components/global-skeletons";
import ChildCards from "@/app/(root)/(management)/children/_components/child-cards";
import {useOrganization} from "@/components/providers/organization-provider";

function ChildCardsWrapper() {
    const {activeOrganization} = useOrganization()
    const orgId = activeOrganization?.id

    const {data, isLoading} = useQuery({
        queryKey: ['children', orgId],
        queryFn: getAllChildren,
        enabled: !!orgId,
        staleTime: Infinity,
    })

    const children = data?.flatMap((c) => (
        c.children.map((child) => ({
            id: child.id,
            name: child.name,
            image: child.image,
            class: child.classId
        }))
    )) || []

    if (isLoading) return (
        <ChildrenSkeleton/>
    )

    if (!data || data.length === 0) {
        return (
            <div className="flex item-center justify-center py-20">
                <p className="text-muted-foreground">
                    No children found. Please refresh the page or try again later.
                </p>
            </div>
        )
    }


    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {children.map((childItem) => (
                <ChildCards
                    key={childItem.id}
                    childItem={childItem}
                />
            ))}
        </div>
    );
}

export default ChildCardsWrapper
