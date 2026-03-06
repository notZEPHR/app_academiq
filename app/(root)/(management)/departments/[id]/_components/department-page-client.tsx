"use client";

import React, {useEffect} from "react";
import {DepartmentHeader} from "./department-header";
import {DepartmentTabs} from "./department-tabs";
import {useQuery} from "@tanstack/react-query";
import {getDepartmentById} from "@/lib/actions/db-queries";
import {useDepartmentStore} from "@/lib/store/department-store";
import {DepartmentTabsSkeleton} from "@/components/global-skeletons";
import dynamic from "next/dynamic";


const EditDepartmentDialog = dynamic(
    () =>
        import("./edit-department-dialog").then((mod) => ({
            default: mod.EditDepartmentDialog,
        })),
    {ssr: false}
);

const DepartmentPageClient = ({id}: { id: string }) => {

    const {data, isPending} = useQuery({
        queryKey: ['department', id],
        queryFn: () => getDepartmentById(id),
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const departmentInfo = data?.[0]

    const setInitialData = useDepartmentStore((state) => state.setInitialData)

    useEffect(() => {
        if (departmentInfo) {
            setInitialData(departmentInfo);
        }
    }, [departmentInfo, setInitialData]);

    if (isPending) return <DepartmentTabsSkeleton/>;

    if (!departmentInfo) {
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
            <DepartmentHeader/>
            <DepartmentTabs
                department={departmentInfo}
            />
            <EditDepartmentDialog
                department={departmentInfo}
            />
        </div>
    );
};

export default DepartmentPageClient;
