"use client"

import {Download} from "lucide-react";
import {Button} from "@/components/ui/button";
import {useQuery} from "@tanstack/react-query";
import {getClassStudents, getClassSubjects} from "@/lib/actions/db-queries";
import * as XLSX from "xlsx";
import {toast} from "sonner";
import {useOrganization} from "@/components/providers/organization-provider";

interface DownloadButtonProp {
    selectedClass: string
    examName: string
    disabled?: boolean
}

const DownloadTemplateButton = ({selectedClass, examName, disabled}: DownloadButtonProp) => {
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id
    const {data: allClassStudents, isLoading: loadingClassStudents} = useQuery({
        queryKey: ['all-classes', orgId, 'class-students', selectedClass],
        queryFn: () => getClassStudents(selectedClass),
        enabled: !!selectedClass && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const selectedClassData = allClassStudents?.find(
        (cls) => cls.id === selectedClass
    )

    const students = selectedClassData?.students ?? []
    const {data: allSubjects, isPending: loadingSubjects} = useQuery({
        queryKey: ['subjects', orgId, 'student-subjects', selectedClass],
        queryFn: () => getClassSubjects(selectedClass),
        enabled: !!selectedClass && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const subjects = allSubjects ?? []

    const handleDownload = () => {
        if (!students.length) {
            return toast.error("No students found for this class")
        }
        if (!subjects.length) {
            return toast.error("No subjects found for this class")
        }

        // STUDENT RESULT SHEET
        const header = [
            "StudentId",
            "Student Name",
            ...subjects.map((subject) => subject.name),
        ]

        // Generating rows for each student
        const rows = students.map((student) => [
            student.id,
            student.name,
            ...subjects.map(() => ""),
        ])

        const resultSheet = XLSX.utils.aoa_to_sheet([
            header,
            ...rows
        ])

        resultSheet["!freeze"] = {ySplit: 1}

        // METADATA SHEET
        const metadata: (string | number)[][] = [
            ["key", "value"],
            ["classId", selectedClass],
            ["examName", examName],
            ["className", selectedClassData?.name ?? ""],
        ]

        subjects.forEach((subject) => {
            metadata.push([`${subject.name}Id`, subject.id])
        })

        // Hiding the student ID
        resultSheet["!ref"] = XLSX.utils.encode_range({
            s: {r: 0, c: 0},
            e: {r: rows.length, c: header.length - 1}
        })

        const metadataSheet = XLSX.utils.aoa_to_sheet(metadata)

        metadataSheet["!protect"] = {
            password: "readonly",
            selectLockedCells: true,
            selectUnlockedCells: true,
        }

        const workbook = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(workbook, resultSheet, "results")
        XLSX.utils.book_append_sheet(workbook, metadataSheet, "metadata")

        XLSX.writeFile(workbook, `class ${selectedClassData?.name ?? ""} results.xlsx`)
    }

    return (
        <div>
            <Button
                variant="link"
                type="button"
                onClick={() => {
                    if (!selectedClass) {
                        return toast.error("Please select a class first")
                    }
                    return handleDownload()
                }}
                disabled={loadingClassStudents || loadingSubjects || disabled}
                className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors cursor-pointer"
            >
                <Download className="h-4 w-4"/>
                Download Template
            </Button>
        </div>
    )
}
export default DownloadTemplateButton
