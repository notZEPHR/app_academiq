"use client"

import React from 'react'
import {useQuery} from "@tanstack/react-query";
import {Role} from "@/lib/sidebar-data";
import ExamCards from "./exam-cards";
import {ExamsSkeleton} from "@/components/global-skeletons";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {useExamStore} from "@/lib/store/exam-store";
import {getAllExams, getChildExams} from "@/lib/actions/db-queries";
import {TooltipProvider} from "@/components/ui/tooltip";
import EditExamForm from "@/app/(root)/(academic)/exams/_components/edit-exam-form";


const ExamCardsWrapper = ({user_role}: { user_role: Role }) => {
    const open = useExamStore(s => s.open);
    const closeDialog = useExamStore(s => s.closeDialog);
    const selectedExam = useExamStore(s => s.exam);

    const isAdmin = user_role === "admin" || user_role === "secretary";
    const isParent = user_role === "parent";

    const {data: allExams, isLoading: loadingAllExams} = useQuery({
        queryKey: ['all-exams'],
        queryFn: getAllExams,
        enabled: isAdmin,
        staleTime: 7 * 24 * 60 * 60 * 1000
    });

    const {data: childrenExams, isLoading: loadingChildrenExams} = useQuery({
        queryKey: ['all-exams', 'child-exams'],
        queryFn: getChildExams,
        enabled: isParent,
        staleTime: 7 * 24 * 60 * 60 * 1000
    });

    const data = isAdmin ? allExams : childrenExams;
    const isLoading = isAdmin ? loadingAllExams : loadingChildrenExams;

    if (isLoading) {
        return <ExamsSkeleton/>
    }

    if (!data || data.length === 0) {
        return (
            <div className="flex item-center justify-center py-20">
                <p className="text-muted-foreground">
                    No exams found. Please refresh the page or try again later.
                </p>
            </div>
        )
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <TooltipProvider>
                {data.map((examItem) => (
                    <ExamCards
                        key={examItem.id}
                        examItem={examItem}
                        user_role={user_role}
                    />
                ))}
            </TooltipProvider>

            <Dialog open={open} onOpenChange={(isOpen) => {
                if (!isOpen) closeDialog();
            }}>
                <DialogContent className="w-[95vw] sm:max-w-2xl">
                    <DialogHeader className="px-6 pt-6">
                        <DialogTitle className="text-3xl">Edit Exam</DialogTitle>
                        <DialogDescription>
                            Update exam information. Changes reflect immediately on
                            the page.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedExam && (
                        <EditExamForm
                            initialData={selectedExam}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
export default ExamCardsWrapper
