"use client"

import {useState} from 'react'
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Calendar, Clock, MoreVertical, Pencil, Trash2, Users} from "lucide-react";
import {Announcement, Priority, UnreadCounts, UpcomingEventsData} from "@/types/utils";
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
import {cn, formatDate, formatTime} from "@/lib/utils";
import {Badge} from "@/components/ui/badge";
import {priorityStatusConfig} from "@/constants/utils";
import {Role} from "@/lib/sidebar-data";
import {useAnnouncementStore} from "@/lib/store/announcement-store";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip";
import {deleteAnnouncement, markAnnouncementAsRead} from "@/lib/actions/user-actions";
import {useOrganization} from "@/components/providers/organization-provider";

interface AnnouncementCardProps {
    announcement: Announcement;
    user_role?: Role;
}

function PriorityBadge({priority}: { priority: Priority }) {
    const config = priorityStatusConfig[priority];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

const GroupList = ({names}: { names: string[] }) => {
    if (names.length === 0) return <span className="text-muted-foreground">All</span>;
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

const AnnouncementCards = ({announcement, user_role}: AnnouncementCardProps) => {
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const setAnnouncement = useAnnouncementStore(s => s.setAnnouncement)
    const openDialog = useAnnouncementStore(s => s.openDialog)
    const {activeOrganization} = useOrganization()

    const {id} = announcement;

    const queryClient = useQueryClient();
    const orgId = activeOrganization?.id

    const {mutate: removeAnnouncement, isPending: deletingAnnouncement} = useMutation({
        mutationFn: deleteAnnouncement,
        mutationKey: ["delete-announcement", announcement.id],
        onMutate: async (id) => {
            await queryClient.cancelQueries({queryKey: ["all-announcements", orgId]});
            await queryClient.cancelQueries({queryKey: ["upcoming-events", orgId]});

            const previousAnnouncements = queryClient.getQueryData<Announcement[]>(["all-announcements", orgId]);
            const previousEvents = queryClient.getQueryData<UpcomingEventsData[]>(["upcoming-events", orgId]);
            const previousCounts = queryClient.getQueryData<UnreadCounts>(["unread-counts", orgId]);

            queryClient.setQueryData<Announcement[]>(["all-announcements", orgId], (old) =>
                old?.filter(a => a.id !== id)
            );
            queryClient.setQueryData<UpcomingEventsData[]>(["upcoming-events", orgId], (old) =>
                old?.filter(e => e.id !== id)
            )
            queryClient.setQueryData<{ announcements: number }>(["unread-counts", orgId], (old) => {
                if (!old) return old;

                const deletedAnnouncement = previousAnnouncements?.find(a => a.id === id);
                if (deletedAnnouncement && !deletedAnnouncement?.isRead) {
                    return {
                        ...old,
                        announcements: Math.max(0, old.announcements - 1),
                    }
                }

                return old
            })
            toast.success("Announcement deleted!")
            return {previousAnnouncements, previousEvents, previousCounts};
        },
        onError: (error, _id, context) => {
            console.error(error)
            if (context?.previousAnnouncements) {
                queryClient.setQueryData(["all-announcements", orgId], context?.previousAnnouncements)
            }
            if (context?.previousEvents) {
                queryClient.setQueryData(["upcoming-events", orgId], context?.previousEvents)
            }
            if (context?.previousCounts) {
                queryClient.setQueryData(["unread-counts", orgId], context?.previousCounts)
            }
            toast.error(error.message || "Failed to delete announcement. Please try again later.")
        }
    })

    const {mutate: markAsRead, isPending: markingAsRead} = useMutation({
        mutationFn: markAnnouncementAsRead,
        mutationKey: ["mark-announcement-as-read", announcement.id],
        onMutate: async (id) => {
            await queryClient.cancelQueries({queryKey: ["all-announcements", orgId]});
            await queryClient.cancelQueries({queryKey: ["unread-counts", orgId]});

            const previousAnnouncements = queryClient.getQueryData<Announcement[]>(["all-announcements", orgId]);
            const previousCounts = queryClient.getQueryData<UnreadCounts>(["unread-counts", orgId]);
            queryClient.setQueryData<Announcement[]>(["all-announcements", orgId], (old) =>
                old?.map(a =>
                    a.id === id ? {...a, isRead: true} : a
                )
            );
            queryClient.setQueryData<{ announcements: number }>(["unread-counts", orgId], (old) => {
                if (!old) return old;
                const target = previousAnnouncements?.find(a => a.id === id);
                if (!target || target.isRead) return old;
                return {
                    ...old,
                    announcements: Math.max(0, old.announcements - 1),
                };
            });
            return {previousAnnouncements, previousCounts};
        },
        onSettled: () => {
            queryClient.invalidateQueries({queryKey: ["all-announcements", orgId]});
            queryClient.invalidateQueries({queryKey: ["unread-counts", orgId]});
        },
        onError: (error, _id, context) => {
            console.error(error)
            if (context?.previousAnnouncements) {
                queryClient.setQueryData(["all-announcements", orgId], context.previousAnnouncements);
            }
            if (context?.previousCounts) {
                queryClient.setQueryData(["unread-counts", orgId], context.previousCounts);
            }
            toast.error(error.message || "Failed to mark announcement as read. Please try again later.")
        },
    })

    const handleDelete = () => {
        if (!id) return;
        removeAnnouncement(id)
    };

    const handleCardClick = () => {
        setExpanded(prev => !prev)
        if (!announcement.isRead && !markingAsRead) {
            markAsRead(id)
        }
    };

    const handleEditClick = () => {
        setDropdownOpen(false);
        setAnnouncement(announcement)
        openDialog()
    };

    return (
        <>
            <div className="cursor-pointer hover:shadow-lg relative min-w-[250px] rounded-3xl h-fit">
                <Card
                    className="rounded-3xl cursor-pointer transition-all duration-300"
                    onClick={(e) => {
                        if ((e.target as HTMLElement).closest("[data-dropdown]")) return;
                        handleCardClick()
                    }}
                >
                    <CardHeader>
                        <CardTitle className="flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                                <div className="flex justify-between items-center">
                                    <PriorityBadge priority={announcement.priority}/>
                                    {!announcement.isRead && (
                                        <div className="absolute top-3 right-5 flex h-2 w-2">
                                            <Badge
                                                className="absolute inline-flex h-2 w-2 p-0 rounded-full bg-primary shrink-0 animate-ping"/>
                                            <Badge
                                                className="relative inline-flex h-2 w-2 p-0 rounded-full bg-primary shrink-0"/>
                                        </div>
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

                            <span>{announcement.name.toUpperCase()}</span>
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
                                            {formatDate(new Date(announcement.date))}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-muted-foreground"/>
                                        <span className="text-sm text-muted-foreground">
                                            {formatTime(announcement.time)}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Users className="h-4 w-4 text-muted-foreground"/>
                                        <span className="text-sm">
                                            <GroupList names={announcement.group}/>
                                        </span>
                                    </div>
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
                            announcement &quot;{announcement.name}&quot;
                            and remove all associated data.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer"
                                           disabled={deletingAnnouncement}>Cancel</AlertDialogCancel>
                        <Button
                            onClick={handleDelete}
                            disabled={deletingAnnouncement}
                            className="bg-destructive cursor-pointer text-white hover:bg-destructive/90"
                        >
                            {/*{deletingAnnouncement ? (*/}
                            {/*    <>*/}
                            {/*        <CustomLoader className="h-4 w-4"/>*/}
                            {/*        &nbsp;Deleting...*/}
                            {/*    </>*/}
                            {/*) : (*/}
                            {/*    "Delete"*/}
                            {/*)}*/}
                            Delete
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
export default AnnouncementCards