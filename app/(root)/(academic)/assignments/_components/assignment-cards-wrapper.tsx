"use client"

import React from 'react'
import {useQuery} from "@tanstack/react-query";
import {Role} from "@/lib/sidebar-data";
import {AssignmentsSkeleton} from "@/components/global-skeletons";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {useAssignmentStore} from "@/lib/store/assignment-store";
import {getAllAssignments, getChildAssignments} from "@/lib/actions/db-queries";
import {TooltipProvider} from "@/components/ui/tooltip";
import AssignmentCards from "@/app/(root)/(academic)/assignments/_components/assignment-cards";
import EditAssignmentForm from "@/app/(root)/(academic)/assignments/_components/edit-assignment-form";
import {splitDateTime} from "@/lib/utils";


const AssignmentCardsWrapper = ({user_role}: { user_role: Role }) => {
    const open = useAssignmentStore(s => s.open);
    const closeDialog = useAssignmentStore(s => s.closeDialog);
    const selectedAssignment = useAssignmentStore(s => s.assignment);

    const isAdmin = user_role === "admin" || user_role === "teacher";
    const isParent = user_role === "parent";

    const {data: allAssignments, isLoading: loadingAllAssignments} = useQuery({
        queryKey: ['all-assignments'],
        queryFn: getAllAssignments,
        enabled: isAdmin,
        staleTime: 7 * 24 * 60 * 60 * 1000
    });

    const assignments = allAssignments?.map((assignment) => {
        const {date: deadlineDate, time: deadlineTime} = splitDateTime(assignment.deadlineDate);
        return {
            ...assignment,
            deadlineDate,
            deadlineTime,
        }
    }) ?? []

    const {data: childrenAssignments, isLoading: loadingChildrenAssignments} = useQuery({
        queryKey: ['all-assignments', 'child-assignments'],
        queryFn: getChildAssignments,
        enabled: isParent,
        staleTime: 7 * 24 * 60 * 60 * 1000
    });

    const childAssignments = childrenAssignments?.map((assignment) => {
        const {date: deadlineDate, time: deadlineTime} = splitDateTime(assignment.deadlineDate);
        return {
            ...assignment,
            deadlineDate,
            deadlineTime,
        }
    })

    const data = (isAdmin ? allAssignments : childrenAssignments) ?? [];
    const isLoading = isAdmin ? loadingAllAssignments : loadingChildrenAssignments;

    if (isLoading) {
        return <AssignmentsSkeleton/>
    }

    if (!data || data.length === 0) {
        return (
            <div className="flex item-center justify-center py-20">
                <p className="text-muted-foreground">
                    No assignments found. Please refresh the page or try again later.
                </p>
            </div>
        )
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <TooltipProvider>
                {data.map((assignmentItem) => (
                    <AssignmentCards
                        key={assignmentItem.id}
                        assignmentItem={assignmentItem}
                        user_role={user_role}
                    />
                ))}
            </TooltipProvider>

            <Dialog open={open} onOpenChange={(isOpen) => {
                if (!isOpen) closeDialog();
            }}>
                <DialogContent className="w-[95vw] sm:max-w-2xl">
                    <DialogHeader className="px-6 pt-6">
                        <DialogTitle className="text-3xl">Edit Assignment</DialogTitle>
                        <DialogDescription>
                            Update assignment information. Changes reflect immediately on
                            the page.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedAssignment && (
                        <EditAssignmentForm
                            initialData={selectedAssignment}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
export default AssignmentCardsWrapper
