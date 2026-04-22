"use client"

import {useQuery} from "@tanstack/react-query";
import {Role} from "@/lib/sidebar-data";
import {AssignmentsSkeleton} from "@/components/global-skeletons";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {useAssignmentStore} from "@/lib/store/assignment-store";
import {getAllAssignments, getAllChildren, getChildAssignments} from "@/lib/actions/db-queries";
import {TooltipProvider} from "@/components/ui/tooltip";
import AssignmentCards from "@/app/(root)/(academic)/assignments/_components/assignment-cards";
import EditAssignmentForm from "@/app/(root)/(academic)/assignments/_components/edit-assignment-form";
import React, {useMemo, useState} from "react";
import {Skeleton} from "@/components/ui/skeleton";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {capitalizeFirstLetter} from "@/lib/utils";


const AssignmentCardsWrapper = ({user_role}: { user_role: Role }) => {
    const open = useAssignmentStore(s => s.open);
    const closeDialog = useAssignmentStore(s => s.closeDialog);
    const selectedAssignment = useAssignmentStore(s => s.assignment);
    const [selectedChildId, setSelectedChildId] = useState<string | undefined>(undefined);

    const isAdmin = user_role === "admin" || user_role === "teacher";
    const isParent = user_role === "parent";

    const {data: allAssignments, isLoading: loadingAllAssignments} = useQuery({
        queryKey: ['all-assignments'],
        queryFn: getAllAssignments,
        enabled: isAdmin,
        staleTime: 7 * 24 * 60 * 60 * 1000
    });

    console.log("The assignments are: ", allAssignments)

    const {data: allChildren, isLoading: loadingChildren} = useQuery({
        queryKey: ['children'],
        queryFn: getAllChildren,
        enabled: isParent,
        staleTime: Infinity,
    })

    const children = useMemo(() => (allChildren ?? []).flatMap(child => (
        child.children.map((c) => ({
            id: c.id,
            name: c.name,
            classId: c.classId,
        }))
    )), [allChildren])


    React.useEffect(() => {
        if (isParent && !selectedChildId) {
            setSelectedChildId(children?.[0]?.id);
        }
    }, [children, selectedChildId, isParent]);

    // const assignments = allAssignments?.map((assignment) => {
    //     const {date: deadlineDate, time: deadlineTime} = splitDateTime(assignment.deadlineDate);
    //     return {
    //         ...assignment,
    //         deadlineDate,
    //         deadlineTime,
    //     }
    // }) ?? []

    const {data: childrenAssignments, isLoading: loadingChildrenAssignments} = useQuery({
        queryKey: ['all-assignments', 'child-assignments', selectedChildId],
        queryFn: ({queryKey}) => {
            const id = queryKey[2]
            if (!id || typeof id !== "string") return Promise.resolve([]);
            return getChildAssignments(id)
        },
        enabled: isParent,
        staleTime: 7 * 24 * 60 * 60 * 1000
    });

    console.log("The child assignments are: ", childrenAssignments)
    // const childAssignments = childrenAssignments?.map((assignment) => {
    //     const {date: deadlineDate, time: deadlineTime} = splitDateTime(assignment.deadlineDate);
    //     return {
    //         ...assignment,
    //         deadlineDate,
    //         deadlineTime,
    //     }
    // })

    const data = (isAdmin ? allAssignments : childrenAssignments) ?? [];
    const isLoading = isAdmin ? loadingAllAssignments : loadingChildrenAssignments;

    if (isLoading) {
        return <AssignmentsSkeleton/>
    }

    if (isParent && !selectedChildId) {
        return <AssignmentsSkeleton/>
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
                            <SelectTrigger className="h-9 w-fit px-4 space-x-2 cursor-pointer">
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
                                        <SelectItem key={c.id} value={c.id} className="cursor-pointer">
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
                        No assignments found. Please refresh the page or try again later.
                    </p>
                </div>
            ) : (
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
                </div>
            )}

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
