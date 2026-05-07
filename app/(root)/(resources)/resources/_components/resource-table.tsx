"use client";

import {Card} from "@/components/ui/card";
import React, {useState} from "react";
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
import {ChevronLeft, ChevronRight, FileTextIcon, Trash2,} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Badge} from "@/components/ui/badge";
import {capitalizeFirstLetter, cn, formatDate, formatFileSize} from "@/lib/utils";
import {Resource, ResourceType} from "@/types/utils";
import {resourceTypeConfig} from "@/constants/utils";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {TableSkeleton} from "@/components/global-skeletons";
import {Role} from "@/lib/sidebar-data";
import UploadResource from "@/app/(root)/(resources)/resources/_components/upload-resource";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getAllResources, getResourceByKey} from "@/lib/actions/db-queries";
import CustomLoader from "@/components/custom-loader";
import {toast} from "sonner";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {deleteResource} from "@/lib/actions/user-actions";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

function TypeBadge({type}: { type: ResourceType }) {
    const config = resourceTypeConfig[type];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

export default function ResourceTable({role}: { role: Role }) {
    const {activeOrganization} = useOrganization()
    const {isOnline} = useNetwork();
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [rowSelection, setRowSelection] = React.useState({});
    const [globalFilter, setGlobalFilter] = React.useState("");
    const [openPreview, setOpenPreview] = React.useState(false)
    const [selectedFileKey, setSelectedFileKey] = React.useState<string | null>(null)
    const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);
    const [pendingAction, setPendingAction] = useState<{ id: string, type: string } | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);

    const isAllowed = role === "admin" || role === "secretary";
    const orgId = activeOrganization?.id;

    const queryClient = useQueryClient();
    const {data: allResources, isLoading} = useQuery({
        queryKey: ['all-resources', orgId],
        queryFn: getAllResources,
        staleTime: Infinity,
        enabled: !!orgId,
    })

    const {data: resource, isLoading: loadingResource} = useQuery({
        queryKey: ['resource', orgId, selectedFileKey],
        queryFn: ({queryKey}) => {
            const key = queryKey[1];
            if (!key || typeof key !== "string") return Promise.resolve([])
            return getResourceByKey(key)
        },
        enabled: !!selectedFileKey && !!orgId,
        staleTime: Infinity,
    })

    const {mutate, isPending} = useMutation({
        mutationKey: ['delete-resource', orgId, selectedResourceId],
        mutationFn: deleteResource,
        onMutate: async (id) => {
            setDeleteDialogOpen(false);
            await queryClient.cancelQueries({queryKey: ["all-resources", orgId]});
            const previous = queryClient.getQueryData<Resource[]>(["all-resources", orgId]);
            queryClient.setQueryData<Resource[]>(["all-resources", orgId], (old) =>
                (old ?? []).filter(a => a.id !== id)
            );
            toast.success("Resource deleted!")
            return {previous};
        },
        onError: (error, _id, context) => {
            console.error(error)
            toast.error(error.message || "Failed to delete resource. Please try again later.")
            queryClient.setQueryData(["all-resources", orgId], context?.previous);
        },
        onSettled: () => {
            setSelectedResourceId(null);
            setPendingAction(null);
        },
    })

    const isResourceBusy = (resourceId: string, action: string) => pendingAction?.id === resourceId && pendingAction?.type === action;

    const handleAction = (resourceId: string, action: string, resourceKey?: string) => {
        if (action === "delete") {
            setSelectedResourceId(resourceId);
            setDeleteDialogOpen(true);
        }

        if (action === "view") {
            if (!resourceKey) return
            setPendingAction({id: resourceId, type: "view"});
            setSelectedFileKey(resourceKey);
            setOpenPreview(true);
        }
        setTimeout(() => {
            setPendingAction(null);
        }, 1000);
    }

    const handleDelete = () => {
        if (!selectedResourceId) return;
        mutate(selectedResourceId);
    }

    const columns: ColumnDef<Resource>[] = [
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
            accessorKey: "type",
            header: "Type",
            cell: ({row}) => <TypeBadge type={row.getValue("type")}/>,
        },
        {
            accessorKey: "size",
            header: "Size ",
            cell: ({row}) => {
                const size = formatFileSize(row.getValue("size") as number);
                return (
                    <span className="font-medium">{size}</span>
                )
            },
        },
        {
            accessorKey: "uploadDate",
            header: "Upload Date",
            cell: ({row}) => {
                const raw = row.getValue("uploadDate") as string;
                const uploadDate = raw ? new Date(raw) : null
                return (
                    <span className="font-medium truncate">{formatDate(uploadDate)}</span>
                )
            },
        },
        {
            id: "actions",
            cell: ({row}) => {
                const busy = isResourceBusy(row.original.id, "view") || isResourceBusy(row.original.id, "delete");
                return (
                    <TooltipProvider>
                        <div className="flex gap-1 text-right">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="cursor-pointer h-8 w-8"
                                        onClick={() => handleAction(row.original.id, "view", row.original.resourceKey)}
                                        disabled={isPending || loadingResource || busy || !isOnline}
                                    >
                                        <FileTextIcon className="size-4"/>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>View</TooltipContent>
                            </Tooltip>
                            {isAllowed && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            className="cursor-pointer h-8 w-8 text-destructive hover:bg-destructive hover:text-white"
                                            onClick={() => handleAction(row.original.id, "delete")}
                                            disabled={busy || !isOnline || !isAllowed}
                                        >
                                            {isPending ? (
                                                <CustomLoader className="size-3 border-foreground"/>
                                            ) : (
                                                <Trash2 className="size-4"/>
                                            )}
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Delete</TooltipContent>
                                </Tooltip>
                            )}
                        </div>
                    </TooltipProvider>
                )
            },
        },
    ];

    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data: allResources ?? [],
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
            return (
                row.original.name.toLowerCase().includes(search) ||
                row.original.type.toLowerCase().includes(search)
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
                    <h1 className="text-3xl font-bold tracking-tight">
                        Resources Library
                    </h1>
                    <p className="text-muted-foreground">
                        {isAllowed ? (
                            "Manage educational resources and materials"
                        ) : (
                            "Get access to school resources with ease"
                        )}
                    </p>
                </div>
                {isAllowed && (
                    <UploadResource/>
                )}
            </div>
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
                            placeholder="Search Resources..."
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

            <Dialog open={openPreview} onOpenChange={(open) => {
                setOpenPreview(open);
                if (!open) {
                    setSelectedFileKey(null);
                }
            }}>
                <DialogContent className="max-w-5xl w-[90vw] max-sm:rounded-lg">
                    <DialogHeader>
                        <DialogTitle>Resource Preview</DialogTitle>
                        <DialogDescription></DialogDescription>
                    </DialogHeader>
                    <div className="border rounded-md p-2 overflow-auto max-h-[70vh]">
                        {resource ? (
                            <iframe
                                src={resource}
                                className="w-full h-[70vh]"
                            />
                        ) : (
                            <div className="flex justify-center items-center">
                                <CustomLoader className="border-primary h-6 w-6"/>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently reject the resource from the library.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
                        <Button
                            onClick={handleDelete}
                            className="bg-destructive cursor-pointer text-white hover:bg-destructive/90"
                        >
                            Reject
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
