"use client";

import React, { useEffect } from "react";
import { StudentHeader } from "./StudentHeader";
import { StudentTabs } from "./StudentTabs";
import type { StudentBundle } from "./mock-data";
import { useStudentStore } from "@/lib/store/student-store";
import dynamic from "next/dynamic";

const EditStudentDialog = dynamic(
  () =>
    import("./EditStudentDialog").then((mod) => ({
      default: mod.EditStudentDialog,
    })),
  { ssr: false }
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
  }, [initialData]);

  if (!data) return null;

  return (
    <div className="space-y-6">
      <StudentHeader />
      <StudentTabs {...data} />
      <EditStudentDialog />
    </div>
  );
}
