"use client";

import {Card} from "@/components/ui/card";
import {useState} from "react";
import {
    type ColumnDef,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    type SortingState,
    useReactTable,
} from "@tanstack/react-table";
import {ChevronLeft, ChevronRight, Pencil, Plus, Trash2,} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {capitalizeFirstLetter} from "@/lib/utils";
import {Subject, SubjectActionType} from "@/types/utils";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {TableSkeleton} from "@/components/global-skeletons";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getAllSubjects} from "@/lib/actions/db-queries";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {toast} from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import dynamic from "next/dynamic";
import CustomLoader from "@/components/custom-loader";
import {removeSubject} from "@/lib/actions/user-actions";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

const AddSubjectForm = dynamic(() => import("./add-subject-form"), {ssr: false})
const EditSubjectForm = dynamic(() => import("./edit-subject-form"), {ssr: false})

type SubjectRow = Omit<Subject, "organizationId">

export default function SubjectsTable() {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [isFormComplete, setIsFormComplete] = useState(false);
    const [isEditFormComplete, setIsEditFormComplete] = useState(false);
    const [globalFilter, setGlobalFilter] = useState("");
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState<SubjectRow | null>(null);
    const [pendingAction, setPendingAction] = useState<{ id: string, type: "delete" } | null>(null);
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const queryClient = useQueryClient()

    const orgId = activeOrganization?.id
    const {data, isLoading} = useQuery({
        queryKey: ['subjects', orgId],
        queryFn: getAllSubjects,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const subjects = data ?? []

    const {mutate: deleteSubject, isPending: deletingSubject} = useMutation({
        mutationFn: removeSubject,
        mutationKey: ['delete-subject'],
        onSuccess: () => {
            setDeleteDialogOpen(false);
            toast.success("The subject has been deleted.");
            queryClient.invalidateQueries({queryKey: ['subjects']})
        },
        onError: (error) => {
            toast.error(error.message || "Failed to delete subject.");
        },
        onSettled: () => {
            setPendingAction(null);
        }
    })

    const isDepartmentBusy = (subjectId: string, action: "delete") => pendingAction?.id === subjectId && pendingAction?.type === action;

    const handleAction = (subjectId: string, actionType: SubjectActionType) => {
        const subject = subjects?.find((s) => s.id === subjectId) || null;
        setSelectedSubject(subject);

        if (actionType === "edit") {
            setIsEditOpen(true);
            return;
        }

        if (actionType === "delete") {
            setDeleteDialogOpen(true)
        }
    };

    const handleDelete = () => {
        const id = selectedSubject?.id
        if (!id) return
        setPendingAction({id, type: "delete"})
        deleteSubject(id)
    }

    const columns: ColumnDef<SubjectRow>[] = [
        {
            id: "select",
            header: ({table}) => (
                <Checkbox
                    checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && "indeterminate")
                    }
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell: ({row}) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "name",
            header: "Name",
            cell: ({row}) => (
                <span className="font-medium truncate">{capitalizeFirstLetter(row.getValue("name"))}</span>
            ),
        },
        {
            accessorKey: "department",
            header: "Department",
            cell: ({row}) => {
                const department = row.original.department;
                const name = department.name;
                return (
                    <span className="font-medium">{capitalizeFirstLetter(name)}</span>
                )
            }
        },
        {
            accessorKey: "classes",
            header: "Classes",
            cell: ({row}) => {
                const classes = row.original.classes ?? [];
                const names = classes.map(c => capitalizeFirstLetter(c.name))
                const limited = names.slice(0, 3)
                return (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                            <span className="font-medium cursor-help truncate">
                                {classes.length > 0 ? limited.join(", ") : "-"}
                                {names.length > 2 && "..."}
                            </span>
                            </TooltipTrigger>
                            <TooltipContent>
                                {names.join(", ")}
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )
            },
        },
        {
            accessorKey: "teachers",
            header: "Teachers",
            cell: ({row}) => {
                const teachers = row.original.teachers ?? [];
                const names = teachers.map(t => capitalizeFirstLetter(t.name))
                const limited = names.slice(0, 3)
                return (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span className="font-medium cursor-help truncate">
                                    {teachers.length > 0 ? limited.join(", ") : "-"}
                                    {names.length > 2 && "..."}
                                </span>
                            </TooltipTrigger>
                            <TooltipContent>
                                {names.join(", ")}
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )
            },
        },
        {
            id: "actions",
            cell: ({row}) => {
                const busy = isDepartmentBusy(row.original.id, "delete")
                return (
                    <TooltipProvider>
                        <div className="flex gap-1 text-right">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="cursor-pointer h-8 w-8"
                                        onClick={() => handleAction(row.original.id, "edit")}
                                        disabled={deletingSubject || busy}
                                    >
                                        <Pencil className="size-4"/>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>Edit</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="cursor-pointer h-8 w-8 text-destructive hover:bg-destructive hover:text-white"
                                        onClick={() => handleAction(row.original.id, "delete")}
                                        disabled={deletingSubject || busy}
                                    >
                                        {busy ? (
                                            <CustomLoader className="size-3 border-foreground"/>
                                        ) : (
                                            <Trash2 className="size-4"/>
                                        )}
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>Delete</TooltipContent>
                            </Tooltip>
                        </div>
                    </TooltipProvider>
                )
            },
        },
    ];

    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data: subjects,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onSortingChange: setSorting,
        onRowSelectionChange: setRowSelection,
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: (row, _columnId, filterValue) => {
            const search = filterValue.toLowerCase();

            const classesStr = row.original.classes.join(" ").toLowerCase()

            const teachersStr = row.original.teachers.join(" ").toLowerCase()

            return (
                row.original.name.toLowerCase().includes(search) ||
                row.original.department.name.toLowerCase().includes(search) ||
                classesStr.includes(search) ||
                teachersStr.includes(search)
            );
        },
        state: {
            sorting,
            rowSelection,
            globalFilter,
        },
        initialState: {
            pagination: {pageSize: 5},
        },
    });


    const pageCount = table.getPageCount();
    const currentPage = table.getState().pagination.pageIndex + 1;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Subjects</h1>
                    <p className="text-muted-foreground">
                        Manage all subjects in your school
                    </p>
                </div>
                <Dialog onOpenChange={(open) => {
                    if (!open) {
                        setIsFormComplete(false);
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button className="cursor-pointer" disabled={!isOnline}>
                            {!isOnline ? (
                                <p className="text-xs text-yellow-600 font-medium">
                                    Network error
                                </p>
                            ) : (
                                <>
                                    <Plus className="h-4 w-4"/>
                                    <span className="action-btn">Add Subject</span>
                                </>
                            )}
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-lg max-w-3xl">
                        {!isFormComplete && (
                            <DialogHeader className="px-6">
                                <DialogTitle className="text-3xl">Add Subject</DialogTitle>
                                <DialogDescription>
                                    Add subjects to your organization. Assign classes and teachers associated with
                                    it.
                                </DialogDescription>
                            </DialogHeader>
                        )}
                        <AddSubjectForm onCompleteChange={setIsFormComplete}/>
                    </DialogContent>
                </Dialog>
            </div>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the subject.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer"
                                           disabled={deletingSubject}>Cancel</AlertDialogCancel>
                        <Button
                            onClick={handleDelete}
                            className="bg-destructive cursor-pointer text-white hover:bg-destructive/90"
                        >
                            {deletingSubject
                                ? (
                                    <>
                                        <CustomLoader className="h-4 w-4"/>
                                        &nbsp;Deleting...
                                    </>
                                ) : "Delete"
                            }
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Card>
                <div className="w-full space-y-4 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Show</span>
                            <Select
                                value={String(table.getState().pagination.pageSize)}
                                onValueChange={(value) => table.setPageSize(Number(value))}
                            >
                                <SelectTrigger className="h-8 w-16">
                                    <SelectValue/>
                                </SelectTrigger>
                                <SelectContent>
                                    {[5, 10, 20].map((size) => (
                                        <SelectItem key={size} value={String(size)}>
                                            {size}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <span className="text-sm text-muted-foreground">entries</span>
                        </div>
                        <Input
                            placeholder="Search..."
                            value={globalFilter}
                            onChange={(e) => setGlobalFilter(e.target.value)}
                            className="h-8 w-full sm:w-64"
                        />
                    </div>

                    <div className="rounded-lg border">
                        <Table>
                            <TableHeader>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => (
                                            <TableHead key={header.id}>
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                        header.column.columnDef.header,
                                                        header.getContext()
                                                    )}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    Array.from({length: 5}).map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell colSpan={columns.length}>
                                                <TableSkeleton/>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : table.getRowModel().rows.length ? (
                                    table.getRowModel().rows.map((row) => (
                                        <TableRow
                                            key={row.id}
                                            data-state={row.getIsSelected() && "selected"}
                                        >
                                            {row.getVisibleCells().map((cell) => (
                                                <TableCell key={cell.id}>
                                                    {flexRender(
                                                        cell.column.columnDef.cell,
                                                        cell.getContext()
                                                    )}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={columns.length}
                                            className="h-24 text-center"
                                        >
                                            No results.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            Showing{" "}
                            {table.getState().pagination.pageIndex *
                                table.getState().pagination.pageSize +
                                1}{" "}
                            to{" "}
                            {Math.min(
                                (table.getState().pagination.pageIndex + 1) *
                                table.getState().pagination.pageSize,
                                table.getFilteredRowModel().rows.length
                            )}{" "}
                            of {table.getFilteredRowModel().rows.length} entries
                        </p>
                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => table.previousPage()}
                                disabled={!table.getCanPreviousPage()}
                            >
                                <ChevronLeft className="h-4 w-4"/>
                                <span className="sr-only">Previous page</span>
                            </Button>
                            {Array.from({length: pageCount}, (_, i) => i + 1).map(
                                (page) => (
                                    <Button
                                        key={page}
                                        variant={currentPage === page ? "default" : "outline"}
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => table.setPageIndex(page - 1)}
                                    >
                                        {page}
                                    </Button>
                                )
                            )}
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => table.nextPage()}
                                disabled={!table.getCanNextPage()}
                            >
                                <ChevronRight className="h-4 w-4"/>
                                <span className="sr-only">Next page</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </Card>

            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="w-[95vw] sm:max-w-2xl">
                    {!isEditFormComplete && (
                        <DialogHeader className="px-6">
                            <DialogTitle className="text-3xl">Edit Subject</DialogTitle>
                            <DialogDescription>
                                Update subject information. Changes reflect immediately on
                                the page.
                            </DialogDescription>
                        </DialogHeader>
                    )}
                    {selectedSubject && (
                        <EditSubjectForm
                            initialData={selectedSubject}
                            onCompleteChange={(complete) => {
                                setIsEditFormComplete(true)
                                if (complete) {
                                    setTimeout(() => {
                                        setIsEditOpen(false);
                                        setSelectedSubject(null);
                                    }, 2000);
                                }
                            }}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
