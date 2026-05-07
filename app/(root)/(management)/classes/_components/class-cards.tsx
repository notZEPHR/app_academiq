"use client"

import {useState} from 'react'
import {Class} from "@/types/utils";
import {Role} from "@/lib/sidebar-data";
import {LibraryBig, MoreVertical, Pencil, Trash2, UserRound, Users} from "lucide-react";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {capitalizeFirstLetter} from "@/lib/utils";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from "@/components/ui/dropdown-menu";
import {Button} from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {useClassStore} from "@/lib/store/class-store";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {removeClass} from "@/lib/actions/user-actions";
import {Badge} from "@/components/ui/badge";
import {useOrganization} from "@/components/providers/organization-provider";

interface ClassCardsProps {
    classItem: Class;
    user_role?: Role;
}

const ClassCards = ({classItem, user_role}: ClassCardsProps) => {
    const {activeOrganization} = useOrganization()
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const setClass = useClassStore(s => s.setClass)
    const openDialog = useClassStore(s => s.openDialog)

    const queryClient = useQueryClient();
    const orgId = activeOrganization?.id

    const {mutate: deleteClass, isPending: deletingClass} = useMutation({
        mutationFn: removeClass,
        mutationKey: ["delete-class", orgId, classItem.id],
        onMutate: async (id) => {
            await queryClient.cancelQueries({queryKey: ["all-classes", orgId]});
            const previous = queryClient.getQueryData<Class[]>(["all-classes", orgId]);
            queryClient.setQueryData<Class[]>(["all-classes", orgId], (old) =>
                old?.filter(a => a.id !== id)
            );
            toast.success("Class deleted!")
            return {previous};
        },
        onError: (error, _id, context) => {
            console.error(error)
            toast.error(error.message || "Failed to delete class. Please try again later.")
            queryClient.setQueryData(["all-classes", orgId], context?.previous);
        },
    })

    const handleDelete = (id: string) => {
        deleteClass(id)
    };

    const handleEditClick = () => {
        setDropdownOpen(false);
        setClass(classItem)
        openDialog()
    };

    const subjectCount = classItem.subjects ?? 0
    const studentCount = classItem.students ?? 0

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
                                <Badge
                                    className="bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-100 hover:bg-red-100">
                                    {capitalizeFirstLetter(classItem.department.name)}
                                </Badge>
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
                                                        handleEditClick();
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

                            <span>{classItem.name.toUpperCase()}</span>
                        </CardTitle>
                        <CardDescription>{expanded ? "Click to hide details" : "Click to show details"}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-4">
                            <div className={`transition-all duration-300 overflow-hidden ${
                                expanded ? "max h-25 mt-4 opacity-100" : "max h-0 mt-0 opacity-0"
                            }`}>
                                <div className="flex flex-col gap-3">
                                    <div className="flex items-center gap-2">
                                        <UserRound className="h-4 w-4 text-muted-foreground"/>
                                        <span className="text-sm">
                                            {capitalizeFirstLetter(classItem.classTeacher.name)}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Users className="h-4 w-4 text-muted-foreground"/>
                                        <span className="text-sm">
                                            {studentCount === 1
                                                ? `${studentCount} Student`
                                                : `${studentCount} Students`
                                            }
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <LibraryBig className="h-4 w-4 text-muted-foreground"/>
                                        <span className="text-sm">
                                            {subjectCount === 1
                                                ? `${subjectCount} Subject`
                                                : `${subjectCount} Subjects`
                                            }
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
                            class &quot;{capitalizeFirstLetter(classItem.name)}&quot;
                            and remove all associated data.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer"
                                           disabled={deletingClass}>Cancel</AlertDialogCancel>
                        <Button
                            onClick={() => handleDelete(classItem.id)}
                            disabled={deletingClass || (user_role !== "admin" && user_role !== "secretary")}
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
export default ClassCards
