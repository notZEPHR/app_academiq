"use client";

import {Card} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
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
import {ChevronLeft, ChevronRight, FileTextIcon, Plus, Trash2,} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import Link from "next/link";
import {Department} from "@/types/utils";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import AddDepartmentForm from "./add-department-form";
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
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getAllDepartments} from "@/lib/actions/db-queries";
import {capitalizeFirstLetter} from "@/lib/utils";
import {TableSkeleton} from "@/components/global-skeletons";
import {removeDepartment} from "@/lib/actions/user-actions";
import CustomLoader from "@/components/custom-loader";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";


type DepartmentRow = Department

export default function DepartmentsTable() {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [isFormComplete, setIsFormComplete] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedDepartment, setSelectedDepartment] = useState<DepartmentRow | null>(null);
    const [pendingAction, setPendingAction] = useState<{ id: string, type: "delete" } | null>(null);
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const queryClient = useQueryClient()
    const orgId = activeOrganization?.id

    const {data: allDepartments, isLoading: isLoading} = useQuery({
        queryKey: ['departments', orgId],
        queryFn: getAllDepartments,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const {mutate: deleteDepartment, isPending: deletingDepartment} = useMutation({
        mutationFn: removeDepartment,
        mutationKey: ['delete-department', orgId],
        onSuccess: () => {
            setDeleteDialogOpen(false);
            toast.success("The department has been deleted.");
            queryClient.invalidateQueries({queryKey: ['departments', orgId]})
        },
        onError: (error) => {
            toast.error(error.message || "Failed to delete department.");
        },
        onSettled: () => {
            setPendingAction(null);
        }
    })

    const isDepartmentBusy = (departmentId: string, action: "delete") => pendingAction?.id === departmentId && pendingAction?.type === action;

    const handleAction = (departmentId: string) => {
        const department = allDepartments?.find((d) => d.id === departmentId) || null
        setSelectedDepartment(department)
        setDeleteDialogOpen(true)
    };

    const handleDelete = () => {
        const id = selectedDepartment?.id
        if (!id) return
        setPendingAction({id, type: "delete"})
        deleteDepartment(id)
    }

    const columns: ColumnDef<DepartmentRow>[] = [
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
            accessorKey: "head",
            header: "Head",
            cell: ({row}) => {
                const value = row.getValue("head") as { id: string; name: string } | null
                const head = value?.name
                    ? capitalizeFirstLetter(value.name)
                    : "-"
                return (
                    <span className="font-medium truncate">{head}</span>
                )
            },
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
                        <div className="flex justify-end gap-1 text-right">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline" className="h-8 w-8" disabled={deletingDepartment || busy}
                                            asChild={!deletingDepartment && !busy}>
                                        <Link href={`/departments/${row.original.id}`}>
                                            <FileTextIcon className="size-4"/>
                                        </Link>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>View Details</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="cursor-pointer h-8 w-8 text-destructive hover:bg-destructive hover:text-white"
                                        onClick={() => handleAction(row.original.id)}
                                        disabled={deletingDepartment || busy}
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
        data: allDepartments ?? [],
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onSortingChange: setSorting,
        onRowSelectionChange: setRowSelection,
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: "includesString",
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
                    <h1 className="text-3xl font-bold tracking-tight">Departments</h1>
                    <p className="text-muted-foreground">
                        Manage all departments in your school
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
                                    <span className="action-btn">Add Department</span>
                                </>
                            )}
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-lg p-0 max-w-lg">
                        {!isFormComplete && (
                            <DialogHeader className="px-6 pt-6">
                                <DialogTitle className="text-3xl">Add Department</DialogTitle>
                                <DialogDescription>
                                    Create a new department and assign a head of department.
                                </DialogDescription>
                            </DialogHeader>
                        )}
                        <AddDepartmentForm
                            className="shadow-none bg-transparent"
                            onCompleteChange={setIsFormComplete}
                        />
                    </DialogContent>
                </Dialog>
            </div>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the
                            application and remove all associated data.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer"
                                           disabled={deletingDepartment}>Cancel</AlertDialogCancel>
                        <Button
                            onClick={handleDelete}
                            className="bg-destructive cursor-pointer text-white hover:bg-destructive/90"
                        >
                            {deletingDepartment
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
        </div>
    );
}
