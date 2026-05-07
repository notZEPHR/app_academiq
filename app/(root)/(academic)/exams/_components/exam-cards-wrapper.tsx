"use client"

import {useQuery} from "@tanstack/react-query";
import {Role} from "@/lib/sidebar-data";
import ExamCards from "./exam-cards";
import {ExamsSkeleton} from "@/components/global-skeletons";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {useExamStore} from "@/lib/store/exam-store";
import {getAllChildren, getAllExams, getChildExams} from "@/lib/actions/db-queries";
import {TooltipProvider} from "@/components/ui/tooltip";
import EditExamForm from "@/app/(root)/(academic)/exams/_components/edit-exam-form";
import React, {useMemo, useState} from "react";
import {Skeleton} from "@/components/ui/skeleton";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {capitalizeFirstLetter} from "@/lib/utils";
import {useOrgStore} from "@/lib/store/organization-store";
import {useOrganization} from "@/components/providers/organization-provider";


const ExamCardsWrapper = ({user_role}: { user_role: Role }) => {
    const {activeOrganization} = useOrganization()
    const open = useExamStore(s => s.open);
    const closeDialog = useExamStore(s => s.closeDialog);
    const selectedExam = useExamStore(s => s.exam);
    const isOrgLoading = useOrgStore((state) => state.isLoading)
    const [selectedChildId, setSelectedChildId] = useState<string | undefined>();

    const isAdmin = user_role === "admin" || user_role === "secretary";
    const isParent = user_role === "parent";

    const orgId = activeOrganization?.id;
    const {data: allExams, isLoading: loadingAllExams} = useQuery({
        queryKey: ['all-exams', orgId],
        queryFn: getAllExams,
        enabled: isAdmin && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    });

    const {data: allChildren, isLoading: loadingChildren} = useQuery({
        queryKey: ['children', orgId],
        queryFn: getAllChildren,
        enabled: isParent && !!orgId,
        staleTime: Infinity,
    })

    const children = useMemo(() => (allChildren ?? []).flatMap(child => (
        child.children.map((c) => ({
            id: c.id,
            name: c.name,
            classId: c.classId,
            classname: c.classname,
        }))
    )), [allChildren])


    React.useEffect(() => {
        if (children?.length && !selectedChildId) {
            setSelectedChildId(children[0]?.id);
        }
    }, [children, selectedChildId]);

    const {data: childrenExams, isLoading: loadingChildrenExams} = useQuery({
        queryKey: ['all-exams', 'child-exams', selectedChildId],
        queryFn: ({queryKey}) => {
            const id = queryKey[2];
            if (!id || typeof id !== "string") return Promise.resolve([]);
            return getChildExams({id});
        },
        enabled: isParent && !!selectedChildId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    });

    const data = isAdmin ? allExams : childrenExams;
    const isLoading = isAdmin ? loadingAllExams : loadingChildrenExams;

    if (isLoading || isOrgLoading) {
        return <ExamsSkeleton/>
    }

    if (isParent && !selectedChildId) {
        return <ExamsSkeleton/>;
    }

    return (
        <div className="flex flex-col gap-6">
            {isParent && (
                <div className="flex items-center justify-end">
                    {loadingChildren ? (
                        <Skeleton className="h-9 w-[70px] px-4 space-x-2"/>
                    ) : (
                        <Select
                            value={selectedChildId ?? ""}
                            onValueChange={setSelectedChildId}
                            disabled={allChildren?.length === 0 || !allChildren || !isParent}
                        >
                            <SelectTrigger className="h-9 w-fit px-4 space-x-2">
                                <SelectValue
                                    placeholder={allChildren?.length ? "Select Child" : "No Children Found"}/>
                            </SelectTrigger>
                            <SelectContent>
                                {loadingChildren ? (
                                    <SelectItem value="loading" disabled>
                                        Loading...
                                    </SelectItem>
                                ) : (
                                    children.map((c) => (
                                        <SelectItem key={c.id} value={c.id}>
                                            {capitalizeFirstLetter(c.name)}
                                        </SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                    )}
                </div>
            )}
            {(!data || data.length === 0) && !isLoading ? (
                <div className="flex item-center justify-center py-20">
                    <p className="text-muted-foreground">
                        No exams found. Please refresh the page or try again later.
                    </p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <TooltipProvider>
                        {data?.map((examItem) => (
                            <ExamCards
                                key={examItem.id}
                                examItem={examItem}
                                user_role={user_role}
                            />
                        ))}
                    </TooltipProvider>
                </div>
            )}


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
