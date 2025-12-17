"use client";
import React, {useEffect} from "react";
import type {TeacherBundle} from "./mock-data";
import {TeacherHeader} from "./teacher-header";
import {TeacherTabs} from "./teacher-tabs";
import {useTeacherStore} from "@/lib/store/teacher-store";
import dynamic from "next/dynamic";

const EditTeacherDialog = dynamic(
    () =>
        import("./edit-teacher-dialog").then((mod) => ({
            default: mod.EditTeacherDialog,
        })),
    {ssr: false}
);

export function TeacherPageClient({
                                      initialData,
                                  }: {
    initialData: TeacherBundle;
}) {

    const setInitialData = useTeacherStore((state) => state.setInitialData);
    const data = useTeacherStore((state) => state.data);


    useEffect(() => {
        setInitialData(initialData);
    }, [initialData, setInitialData]);

    if (!data) return null;

    return (
        <div className="space-y-6">
            <TeacherHeader/>
            <TeacherTabs {...data}/>

            <EditTeacherDialog/>
        </div>
    );
}
