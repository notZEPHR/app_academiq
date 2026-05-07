"use client"

import React, {useState} from 'react'
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Calendar, Clock, Info, MoreVertical, NotebookPen, Pencil, Trash2, Users} from "lucide-react";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {Button} from "@/components/ui/button";
import {Assignment, AssignmentStatus} from "@/types/utils";
import {Role} from "@/lib/sidebar-data";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {Badge} from "@/components/ui/badge";
import {capitalizeFirstLetter, cn, formatDate, formatTime, splitDateTime} from "@/lib/utils";
import {useAssignmentStore} from "@/lib/store/assignment-store";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {assignmentStatusConfig} from "@/constants/utils";
import {removeAssignment} from "@/lib/actions/user-actions";
import {useOrganization} from "@/components/providers/organization-provider";

interface AssignmentCardProps {
    assignmentItem: Assignment
    user_role?: Role;
}

const ClassList = ({names}: { names: string[] }) => {
    const limited = names.slice(0, 2);
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                            <span className="font-medium text-muted-foreground cursor-help truncate">
                                {limited.join(", ")}
                                {names.length > 2 && "..."}
                            </span>
            </TooltipTrigger>
            <TooltipContent>
                {names.join(", ")}
            </TooltipContent>
        </Tooltip>
    )
}

function AssignmentStatusBadge({status}: { status: string }) {
    const config = assignmentStatusConfig[status as AssignmentStatus];
    return (
        <Badge variant="outline" className={cn("badge", config.className)}>
            {config.label}
        </Badge>
    )
}

const getAssignmentStatus = (
    deadlineDate: string,
    status: AssignmentStatus
): AssignmentStatus => {
    if (status === "archived") return "archived";

    const now = new Date()
    const deadline = new Date(deadlineDate)

    if (now < deadline) {
        return "active"
    }

    return "closed"
}

const AssignmentCards = ({assignmentItem, user_role}: AssignmentCardProps) => {
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const setAssignment = useAssignmentStore(s => s.setAssignment)
    const openDialog = useAssignmentStore(s => s.openDialog)
    const [status, setStatus] = useState<AssignmentStatus>("active")
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id;

    const {date: deadlineDate, time: deadlineTime} = splitDateTime(assignmentItem.deadlineDate)

    React.useEffect(() => {
        const updateStatus = () => {
            setStatus(
                getAssignmentStatus(
                    assignmentItem.deadlineDate,
                    assignmentItem.status,
                )
            )
        }

        updateStatus()
        const interval = setInterval(updateStatus, 60000)
        return () => clearInterval(interval)
    }, [assignmentItem])

    const classes = user_role === "admin" ? assignmentItem.classes.map(c => c.name) : [];

    const queryClient = useQueryClient();
    const {mutate: deleteAssignment, isPending: deletingAssignment} = useMutation({
        mutationFn: removeAssignment,
        mutationKey: ["delete-assignment", assignmentItem.id],
        onMutate: async (id) => {
            await queryClient.cancelQueries({queryKey: ["all-assignments", orgId]});
            const previous = queryClient.getQueryData<Assignment[]>(["all-assignments", orgId]);
            queryClient.setQueryData<Assignment[]>(["all-assignments", orgId], (old) =>
                old?.filter(a => a.id !== id)
            );
            toast.success("Assignment deleted!")
            return {previous};
        },
        onError: (error, _id, context) => {
            console.error(error)
            toast.error(error.message || "Failed to delete assignment. Please try again later.")
            queryClient.setQueryData(["all-assignments", orgId], context?.previous);
        },
    })


    const handleDelete = () => {
        const {id} = assignmentItem;
        if (!id) return;
        deleteAssignment(id)
    };

    const handleEditClick = () => {
        setDropdownOpen(false);
        setAssignment(assignmentItem)
        openDialog()
    };

    return (
        <>
            <div className="cursor-pointer hover:shadow-lg relative min-w-[250px] rounded-3xl h-fit">
                <Card
                    className="rounded-3xl cursor-pointer transition-all duration-300"
                    onClick={(e) => {
                        if ((e.target as HTMLElement).closest("[data-dropdown]")) return;
                        setExpanded(prev => !prev)
                    }}
                >
                    <CardHeader>
                        <CardTitle className="flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <AssignmentStatusBadge status={status}/>
                                    {status === "closed" && (
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Info
                                                        className="h-4 w-4 my-1 stroke-primary cursor-help"/>
                                                </TooltipTrigger>
                                                <TooltipContent>This entry will archive in 24 hours</TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    {(user_role === "admin" || user_role === "teacher") && (
                                        <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="cursor-pointer h-8 w-8">
                                                    <MoreVertical className="h-4 w-4"/>
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="pt-2">
                                                <DropdownMenuItem
                                                    className="cursor-pointer"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEditClick()
                                                    }}
                                                    disabled={status === "closed"}
                                                >
                                                    <Pencil className="text-muted-foreground mr-2 h-4 w-4"/>
                                                    Edit
                                                </DropdownMenuItem>
                                                {user_role === "admin" && (
                                                    <DropdownMenuItem
                                                        className="cursor-pointer text-destructive"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setDropdownOpen(false);
                                                            setDeleteDialogOpen(true);
                                                        }}
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4"/>
                                                        Delete
                                                    </DropdownMenuItem>
                                                )}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    )}
                                </div>
                            </div>

                            <span>{assignmentItem.name.toUpperCase()}</span>
                        </CardTitle>
                        <CardDescription>{expanded ? "Click to hide details" : "Click to show details"}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-4">
                            <div className={`transition-all duration-300 overflow-hidden ${
                                expanded ? "max h-fit mt-4 opacity-100" : "max h-0 mt-0 opacity-0"
                            }`}>
                                <div className="flex flex-col gap-3">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground"/>
                                        <span className="text-sm text-muted-foreground">
                                            {formatDate(new Date(deadlineDate))}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-muted-foreground"/>
                                        <span className="text-sm text-muted-foreground">
                                            {formatTime(deadlineTime)}
                                        </span>
                                    </div>
                                    {user_role === "admin" && (
                                        <div className="flex items-center gap-2">
                                            <Users className="h-4 w-4 text-muted-foreground"/>
                                            <span className="text-sm">
                                                <ClassList names={classes}/>
                                            </span>
                                        </div>
                                    )}
                                    {assignmentItem.description && (
                                        <div className="flex items-start gap-2">
                                            <NotebookPen className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5"/>
                                            <span className="text-sm text-muted-foreground wrap-break-words">
                                                {capitalizeFirstLetter(assignmentItem.description.toLowerCase())}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the
                            assignment &quot;{assignmentItem.name}&quot;
                            and remove all associated data.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer"
                                           disabled={deletingAssignment}>Cancel</AlertDialogCancel>
                        <Button
                            onClick={handleDelete}
                            disabled={deletingAssignment}
                            className="bg-destructive cursor-pointer text-white hover:bg-destructive/90"
                        >
                            Delete
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
export default AssignmentCards
