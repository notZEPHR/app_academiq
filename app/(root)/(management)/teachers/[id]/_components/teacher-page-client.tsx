"use client";

import {useEffect} from "react";
import {TeacherHeader} from "./teacher-header";
import {TeacherTabs} from "./teacher-tabs";
import dynamic from "next/dynamic";
import {useQuery} from "@tanstack/react-query";
import {getTeacherById} from "@/lib/actions/db-queries";
import {TeacherTabsSkeleton} from "@/components/global-skeletons";
import {useTeacherStore} from "@/lib/store/teacher-store";
import {useOrganization} from "@/components/providers/organization-provider";

const EditTeacherDialog = dynamic(
    () =>
        import("./edit-teacher-dialog").then((mod) => ({
            default: mod.EditTeacherDialog,
        })),
    {ssr: false}
);

export function TeacherPageClient({id}: { id: string }) {
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id
    const {data, isPending} = useQuery({
        queryKey: ['teacher', orgId, id],
        queryFn: () => getTeacherById(id),
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const teacherInfo = data?.[0]

    const setInitialData = useTeacherStore((state) => state.setInitialData);

    useEffect(() => {
        if (teacherInfo) {
            setInitialData(teacherInfo);
        }
    }, [teacherInfo, setInitialData]);

    if (isPending) return <TeacherTabsSkeleton/>;

    if (!teacherInfo) {
        return (
            <div className="flex item-center justify-center py-20">
                <p className="text-muted-foreground">
                    No teacher info found. Please refresh the page or try again later.
                </p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <TeacherHeader/>
            <TeacherTabs
                teacher={teacherInfo}
            />

            <EditTeacherDialog
                teacher={teacherInfo}
            />
        </div>
    );
}
