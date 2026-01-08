"use client";

import React, {useEffect} from "react";
import {StudentHeader} from "./student-header";
import {StudentTabs} from "./student-tabs";
import type {StudentBundle} from "./mock-data";
import {useStudentStore} from "@/lib/store/student-store";
import dynamic from "next/dynamic";
import {StudentTabsSkeleton} from "@/components/global-skeletons";

const EditStudentDialog = dynamic(
    () =>
        import("./edit-student-dialog").then((mod) => ({
            default: mod.EditStudentDialog,
        })),
    {ssr: false}
);

export function StudentPageClient({
                                      initialData,
                                  }: {
    initialData: StudentBundle;
}) {
    const setInitialData = useStudentStore((state) => state.setInitialData);
    const data = useStudentStore((state) => state.data);

    useEffect(() => {
        setInitialData(initialData);
    }, [initialData, setInitialData]);

    if (!data) return <StudentTabsSkeleton/>;

    return (
        <div className="space-y-6">
            <StudentHeader/>
            <StudentTabs {...data} />
            <EditStudentDialog/>
        </div>
    );
}
