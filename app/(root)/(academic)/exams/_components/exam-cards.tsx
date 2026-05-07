"use client"

import React, {useState} from 'react'
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {Calendar, Clock, ClockAlert, Info, MoreVertical, NotebookPen, Pencil, Trash2, Users} from "lucide-react";
import {Exam, ExamStatus} from "@/types/utils";
import {cn, formatDate, formatTime} from "@/lib/utils";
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
import {Role} from "@/lib/sidebar-data";
import {useExamStore} from "@/lib/store/exam-store";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {examStatusConfig} from "@/constants/utils";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {archiveExam, postponeExam, removeExam} from "@/lib/actions/user-actions";
import {useOrganization} from "@/components/providers/organization-provider";

interface ExamCardProps {
    examItem: Exam;
    user_role?: Role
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

function ExamStatusBadge({status}: { status: string }) {
    const config = examStatusConfig[status as ExamStatus];
    return (
        <Badge variant="outline" className={cn("badge", config.className)}>
            {config.label}
        </Badge>
    )
}

const ExamCards = ({examItem, user_role}: ExamCardProps) => {
    const [postponeDialogOpen, setPostponeDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const setExam = useExamStore(s => s.setExam)
    const openDialog = useExamStore(s => s.openDialog)
    const [now, setNow] = useState(() => Date.now())
    const hasArchivedRef = React.useRef(false);
    const {activeOrganization} = useOrganization()

    React.useEffect(() => {
        const interval = setInterval(() => {
            setNow(Date.now())
        }, 10000)

        return () => clearInterval(interval);
    }, [])

    const status: ExamStatus = React.useMemo(() => {
        if (examItem.status === "postponed") return "postponed";

        const start = new Date(`${examItem.date}T${examItem.startTime}`).getTime()
        const end = new Date(`${examItem.date}T${examItem.endTime}`).getTime()

        if (now < start) return "upcoming"

        if (now >= start && now < end) return "inProgress"

        return "completed"
    }, [now, examItem])

    const archiveInfo = React.useMemo(() => {
        const endTime = new Date(`${examItem.date}T${examItem.endTime}`).getTime();
        const archiveTime = endTime + 24 * 60 * 60 * 1000;

        const diff = archiveTime - now;

        return {
            isCompleted: now >= endTime,
            shouldArchive: now >= archiveTime,
            timeLeft:
                diff <= 0
                    ? "Archiving..."
                    : `${Math.floor(diff / (1000 * 60 * 60))}h ${Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))}m`
        }
    }, [examItem.date, examItem.endTime, now])

    const classes = user_role === "admin" ? examItem.classes.map(c => c.name) : [];

    const queryClient = useQueryClient();

    const orgId = activeOrganization?.id
    const {mutate: archive} = useMutation({
        mutationFn: archiveExam,
        mutationKey: ["archive-exam", examItem.id],
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ["all-exams", orgId]})
        },
        onError: (error) => {
            console.error(error)
            toast.error(error.message || "Failed to archive exam. Please try again later.")
        },
    })

    React.useEffect(() => {
        if (
            archiveInfo.shouldArchive &&
            !hasArchivedRef.current &&
            examItem.id &&
            !examItem.archived
        ) {
            hasArchivedRef.current = true;
            archive(examItem.id)
        }
    }, [archiveInfo.shouldArchive, examItem.archived, examItem.id, archive])

    const {mutate: deleteExam, isPending: deletingExam} = useMutation({
        mutationFn: removeExam,
        mutationKey: ["delete-exam", examItem.id],
        onMutate: async (id) => {
            await queryClient.cancelQueries({queryKey: ["all-exams"]});
            const previous = queryClient.getQueryData<Exam[]>(["all-exams"]);
            queryClient.setQueryData<Exam[]>(["all-exams"], (old) =>
                old?.filter(a => a.id !== id)
            );
            toast.success("Exam deleted!")
            return {previous};
        },
        onError: (error, _id, context) => {
            console.error(error)
            toast.error(error.message || "Failed to delete exam. Please try again later.")
            queryClient.setQueryData(["all-exams"], context?.previous);
        },
    })

    const {mutate: postpone, isPending: postponingExam} = useMutation({
        mutationFn: postponeExam,
        mutationKey: ["postpone-exam", examItem.id],
        onSuccess: () => {
            toast.success("Exam postponed!")
            setPostponeDialogOpen(false)
            queryClient.invalidateQueries({
                queryKey: ["all-exams"]
            })
        },
        onError: (error) => {
            console.error(error)
            toast.error(error.message || "Failed to postpone exam. Please try again later.")
        }
    })

    const handleDelete = () => {
        const {id} = examItem;
        if (!id) return;
        deleteExam(id)
    };

    const handleEditClick = () => {
        setDropdownOpen(false);
        setExam(examItem)
        openDialog()
    };

    const handlePostpone = () => {
        const {id, name} = examItem;
        if (!id) return;
        postpone({id, name})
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
                                    <ExamStatusBadge status={status}/>
                                    {archiveInfo.isCompleted && !archiveInfo.shouldArchive && (
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Info
                                                        className="h-4 w-4 my-1 stroke-primary cursor-help"/>
                                                </TooltipTrigger>
                                                <TooltipContent>This entry will archive
                                                    in {archiveInfo.timeLeft}</TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    {(user_role === "admin" || user_role === "secretary") && (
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
                                                    disabled={status === "completed" || status === "inProgress"}
                                                >
                                                    <Pencil className="text-muted-foreground mr-2 h-4 w-4"/>
                                                    Edit
                                                </DropdownMenuItem>
                                                {status === "upcoming" && (
                                                    <DropdownMenuItem
                                                        className="cursor-pointer"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setDropdownOpen(false);
                                                            setPostponeDialogOpen(true)
                                                        }}
                                                    >
                                                        <ClockAlert className="text-muted-foreground mr-2 h-4 w-4"/>
                                                        Postpone
                                                    </DropdownMenuItem>
                                                )}
                                                {user_role === "admin" && (
                                                    <DropdownMenuItem
                                                        className="cursor-pointer text-destructive"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setDropdownOpen(false);
                                                            setDeleteDialogOpen(true);
                                                        }}
                                                        disabled={status === "inProgress"}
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

                            <span>{examItem.name.toUpperCase()}</span>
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
                                            {formatDate(new Date(examItem.date))}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-muted-foreground"/>
                                        <span className="text-sm text-muted-foreground">
                                            {formatTime(examItem.startTime)} - {formatTime(examItem.endTime)}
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
                                    {examItem.description && (
                                        <div className="flex items-start gap-2">
                                            <NotebookPen className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5"/>
                                            <span className="text-sm text-muted-foreground wrap-break-words">
                                                {examItem.description}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <AlertDialog open={postponeDialogOpen} onOpenChange={setPostponeDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            To reschedule the exam again you have to edit the date, start time and end time.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer"
                                           disabled={postponingExam}>Cancel</AlertDialogCancel>
                        <Button
                            onClick={handlePostpone}
                            disabled={postponingExam}
                            className="bg-primary cursor-pointer text-white hover:bg-primary/90"
                        >
                            Postpone
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the
                            exam &quot;{examItem.name}&quot;
                            and remove all associated data.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer" disabled={deletingExam}>Cancel</AlertDialogCancel>
                        <Button
                            onClick={handleDelete}
                            disabled={deletingExam}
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
export default ExamCards
