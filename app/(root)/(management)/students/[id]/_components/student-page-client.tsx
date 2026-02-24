"use client";

import React, {useEffect} from "react";
import {StudentTabs} from "./student-tabs";
import {useStudentStore} from "@/lib/store/student-store";
import dynamic from "next/dynamic";
import {StudentTabsSkeleton} from "@/components/global-skeletons";
import {useQuery} from "@tanstack/react-query";
import {getStudentById} from "@/lib/actions/db-queries";
import {StudentHeader} from "./student-header";

const EditStudentDialog = dynamic(
    () =>
        import("./edit-student-dialog").then((mod) => ({
            default: mod.EditStudentDialog,
        })),
    {ssr: false}
);

export function StudentPageClient({id}: { id: string }) {

    const {data, isPending} = useQuery({
        queryKey: ['student', id],
        queryFn: () => getStudentById(id),
        staleTime: Infinity
    })

    const studentInfo = data?.[0]

    const setInitialData = useStudentStore((state) => state.setInitialData);

    useEffect(() => {
        if (studentInfo) {
            setInitialData(studentInfo);
        }
    }, [studentInfo, setInitialData]);

    if (isPending) return <StudentTabsSkeleton/>;

    if (!studentInfo) {
        return (
            <div className="flex item-center justify-center py-20">
                <p className="text-muted-foreground">
                    No student info found. Please refresh the page or try again later.
                </p>
            </div>
        )
    }


    return (
        <div className="space-y-6">
            <StudentHeader/>
            <StudentTabs
                student={studentInfo}
            />
            <EditStudentDialog
                student={studentInfo}
            />
        </div>
    );
}
