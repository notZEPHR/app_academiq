"use client";
import React, { useCallback, useMemo, useState } from "react";
import { StudentHeader } from "./StudentHeader";
import { StudentTabs } from "./StudentTabs";
import type { StudentBundle, StudentProfile } from "./mock-data";
import { EditStudentDialog } from "./EditStudentDialog";

export function StudentPageClient({ initialData }: { initialData: StudentBundle }) {
  const [data, setData] = useState<StudentBundle>(initialData);
  const [open, setOpen] = useState(false);

  const handleEditOpen = useCallback(() => setOpen(true), []);
  const handleOpenChange = useCallback((v: boolean) => setOpen(v), []);

  const handleSubmit = useCallback((updated: StudentProfile) => {
    setData(prev => ({ ...prev, student: { ...updated } }));
    setOpen(false);
  }, []);

  const student = data.student;

  return (
    <div className="space-y-6">
      <StudentHeader student={student} onEdit={handleEditOpen} />
      <StudentTabs
        student={student}
        subjects={data.subjects}
        classes={data.classes}
        grades={data.grades}
        attendance={data.attendance}
        guardians={data.guardians}
        behaviorNotes={data.behaviorNotes}
      />

      <EditStudentDialog
        open={open}
        onOpenChange={handleOpenChange}
        initialValues={student}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
