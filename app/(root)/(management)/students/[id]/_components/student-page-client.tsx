"use client";

import React, {useEffect} from "react";
import {StudentTabs} from "./student-tabs";
import {useStudentStore} from "@/lib/store/student-store";
import dynamic from "next/dynamic";
import {StudentTabsSkeleton} from "@/components/global-skeletons";
import {useQuery} from "@tanstack/react-query";
import {getStudentsById} from "@/lib/actions/db-queries";
import {StudentHeader} from "./student-header";

const EditStudentDialog = dynamic(
    () =>
        import("./edit-student-dialog").then((mod) => ({
            default: mod.EditStudentDialog,
        })),
    {ssr: false}
);

export function StudentPageClient({studentId}: { studentId: string }) {

    const {data, isPending} = useQuery({
        queryKey: ['student-info', studentId],
        queryFn: () => getStudentsById(studentId),
        staleTime: Infinity
    })

    const studentInfo = data?.[0]

    const setInitialData = useStudentStore((state) => state.setInitialData);

    useEffect(() => {
        setInitialData(studentInfo);
    }, [studentInfo, setInitialData]);

    if (!studentInfo) return (
        <div>No student data, please refresh the page or try again later</div>
    )


    if (isPending) return <StudentTabsSkeleton/>;

    return (
        <div className="space-y-6">
            <StudentHeader/>
            <StudentTabs
                student={studentInfo}
            />
            <EditStudentDialog/>
        </div>
    );
}
