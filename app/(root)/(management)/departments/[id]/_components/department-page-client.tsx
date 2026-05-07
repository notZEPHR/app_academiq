"use client";

import {DepartmentHeader} from "./department-header";
import {DepartmentTabs} from "./department-tabs";
import {useQuery} from "@tanstack/react-query";
import {getDepartmentById} from "@/lib/actions/db-queries";
import {DepartmentTabsSkeleton} from "@/components/global-skeletons";
import dynamic from "next/dynamic";
import {useOrganization} from "@/components/providers/organization-provider";

const EditDepartmentDialog = dynamic(
    () =>
        import("./edit-department-dialog").then((mod) => ({
            default: mod.EditDepartmentDialog,
        })),
    {ssr: false}
);

const DepartmentPageClient = ({id}: { id: string }) => {
    const {activeOrganization} = useOrganization()
    const orgId = activeOrganization?.id

    const {data = [], isPending} = useQuery({
        queryKey: ['departments', orgId, id],
        queryFn: () => getDepartmentById(id),
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const department = data[0]

    if (isPending) return <DepartmentTabsSkeleton/>;

    if (!department) {
        return (
            <div className="flex item-center justify-center py-20">
                <p className="text-muted-foreground">
                    No department info found. Please refresh the page or try again later.
                </p>
            </div>
        )
    }


    return (
        <div className="space-y-6">
            <DepartmentHeader department={department}/>
            <DepartmentTabs
                department={department}
            />
            <EditDepartmentDialog
                id={id}
            />
        </div>
    );
};

export default DepartmentPageClient;
