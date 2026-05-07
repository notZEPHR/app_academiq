"use client";

import {Card} from "@/components/ui/card";
import React, {useMemo, useState} from "react";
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
import {ChevronLeft, ChevronRight, FileTextIcon, Trash2} from "lucide-react";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Badge} from "@/components/ui/badge";
import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {ClassResults, Grades} from "@/types/utils";
import {getGradeBadgeConfig} from "@/constants/utils";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,} from "@/components/ui/tooltip";
import CustomLoader from "@/components/custom-loader";
import UploadResults from "./upload-results";
import dynamic from "next/dynamic";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {toast} from "sonner";
import {Input} from "@/components/ui/input";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getAllClasses, getClassResults} from "@/lib/actions/db-queries";
import {TableSkeleton} from "@/components/global-skeletons";
import {archiveResults} from "@/lib/actions/user-actions";
import {Skeleton} from "@/components/ui/skeleton";
import {useOrganization} from "@/components/providers/organization-provider";

const ResultsPreview = dynamic(() => import("./results-preview"));

type ResultsTable = ClassResults;

function StatusBadge({grade}: { grade: Grades }) {
    const config = getGradeBadgeConfig(grade);
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

export default function ResultsTable() {
    const {activeOrganization} = useOrganization()
    const [selectedClassId, setSelectedClassId] = useState<string | undefined>();
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [selectedResult, setSelectedResult] = useState<string | null>(null);
    const [selectedResultId, setSelectedResultId] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
    const [pendingAction, setPendingAction] = useState<{
        id: string;
        type: string;
    } | null>(null);

    const queryClient = useQueryClient();
    const orgId = activeOrganization?.id;

    const {data: allClasses, isLoading: loadingClasses} = useQuery({
        queryKey: ['all-classes', orgId],
        queryFn: getAllClasses,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })
    const classes = (allClasses ?? []).map((cls) => ({
        id: cls.id,
        name: cls.name,
    }))

    React.useEffect(() => {
        if (allClasses?.length) {
            setSelectedClassId(allClasses[0]?.id);
        }
    }, [allClasses]);

    const {data: classResults, isLoading: loadingClassResults} = useQuery({
        queryKey: ["class-results", orgId, selectedClassId],
        queryFn: ({queryKey}) => {
            const id = queryKey[1];
            if (!id || typeof id !== "string") return Promise.resolve([]);
            return getClassResults(id)
        },
        enabled: !!selectedClassId && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const {mutate: archive} = useMutation({
        mutationFn: archiveResults,
        mutationKey: ["delete-results", selectedClassId],
        onMutate: async (id) => {
            await queryClient.cancelQueries({queryKey: ["class-results", selectedClassId]});
            const previous = queryClient.getQueryData<ClassResults[]>(["class-results", selectedClassId]);
            queryClient.setQueryData<ClassResults[]>(["class-results", selectedClassId], (old) =>
                old?.filter(a => a.id !== id)
            );
            setArchiveDialogOpen(false);
            toast.success("Results deleted!")
            return {previous};
        },
        onError: (error, _id, context) => {
            console.error(error)
            toast.error(error.message || "Failed to delete results. Please try again later.")
            queryClient.setQueryData(["class-results", selectedClassId], context?.previous);
        },
        onSettled: () => {
            queryClient.invalidateQueries({queryKey: ["class-results", selectedClassId]});
        }
    })

    const tableData = useMemo(
        () => classResults ?? [],
        [classResults]
    )

    const tableState = useMemo(
        () => ({
            sorting,
            rowSelection,
            globalFilter,
        }),
        [sorting, rowSelection, globalFilter]
    )

    const handleAction = React.useCallback((results: string, resultId: string, actionType: string) => {
        if (actionType === "view") {
            setPendingAction({id: resultId, type: actionType});
            setSelectedResult(results);
            setOpen(true)
        }

        if (actionType === "delete") {
            setSelectedResultId(resultId);
            setArchiveDialogOpen(true);
        }

        setTimeout(() => {
            setPendingAction(null);
        }, 1000);
    }, []);

    const handleArchive = () => {
        if (!selectedResultId) return;
        const id = selectedResultId;
        setPendingAction({id, type: "delete"})
        archive(id)
    }

    const isResultBusy = React.useCallback((resultId: string) => pendingAction?.id === resultId, [pendingAction]);

    const columns: ColumnDef<ResultsTable>[] = useMemo(() => [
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
            accessorKey: "class",
            header: "Class",
            cell: ({row}) => {
                const classData = row.getValue("class") as ResultsTable["class"];
                return (
                    <span className="font-medium truncate">{capitalizeFirstLetter(classData.name)}</span>
                )
            },
        },
        {
            accessorKey: "exam",
            header: "Exam Type",
            cell: ({row}) => {
                const exam = row.getValue("exam") as string;
                return (
                    <span className="font-medium truncate">{capitalizeFirstLetter(exam)}</span>
                )
            },
        },
        {
            accessorKey: "students",
            header: "Total Students",
            cell: ({row}) => (
                <span className="font-medium">{row.getValue("students")}</span>
            ),
        },
        {
            accessorKey: "score",
            header: "Average Score",
            cell: ({row}) => (
                <span className="font-medium">{`${row.getValue("score")}%`}</span>
            ),
        },
        {
            accessorKey: "grade",
            header: "Average Grade",
            cell: ({row}) => <StatusBadge grade={row.getValue("grade")}/>,
        },
        {
            id: "actions",
            cell: ({row}) => {
                const busy = isResultBusy(row.original.id);
                const results = "https://ontheline.trincoll.edu/images/bookdown/sample-local-pdf.pdf";

                return (
                    <TooltipProvider>
                        <div className="flex justify-end gap-1 text-right">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="cursor-pointer h-8 w-8"
                                        onClick={() => handleAction(results, row.original.id, "view")}
                                        disabled={busy}
                                    >
                                        {busy && pendingAction?.type === "view" ? (
                                            <CustomLoader className="size-3 border-foreground"/>
                                        ) : (
                                            <FileTextIcon className="size-4"/>
                                        )}
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>Generate Results</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="cursor-pointer h-8 w-8 text-destructive hover:bg-destructive hover:text-white"
                                        onClick={() => handleAction(results, row.original.id, "delete")}
                                        disabled={busy}
                                    >
                                        {busy && pendingAction?.type === "delete" ? (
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
                );
            },
        },
    ], [handleAction, isResultBusy, pendingAction]);

    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data: tableData,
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
                row.original.exam.toLowerCase().includes(search) ||
                row.original.grade.toLowerCase().includes(search)
            );
        },
        state: tableState,
        initialState: {
            pagination: {pageSize: 5},
        },
    });

    const pageCount = table.getPageCount();
    const currentPage = table.getState().pagination.pageIndex + 1;

    return (
        <div className="space-y-6">
            <UploadResults/>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-5xl w-[90vw] max-sm:rounded-lg">
                    <DialogHeader>
                        <DialogTitle></DialogTitle>
                        <DialogDescription></DialogDescription>
                    </DialogHeader>
                    <ResultsPreview className="contents" document={selectedResult}/>
                </DialogContent>
            </Dialog>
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
                        <div className="flex items-center gap-2 sm:gap-4">
                            {loadingClasses ? (
                                <Skeleton className="h-9 w-[70px] px-4 space-x-2"/>
                            ) : (
                                <Select
                                    value={selectedClassId ?? ""}
                                    onValueChange={setSelectedClassId}
                                    disabled={allClasses?.length === 0}
                                >
                                    <SelectTrigger className="h-9 w-fit px-4 space-x-2">
                                        <SelectValue
                                            placeholder={allClasses?.length ? "Select Class" : "No Classes Found"}/>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {loadingClasses ? (
                                            <SelectItem value="loading" disabled>
                                                Loading...
                                            </SelectItem>
                                        ) : (
                                            classes.map((cls) => (
                                                <SelectItem key={cls.id} value={cls.id}>
                                                    {cls.name}
                                                </SelectItem>
                                            ))
                                        )}
                                    </SelectContent>
                                </Select>
                            )}
                            <Input
                                placeholder="Search..."
                                value={globalFilter}
                                onChange={(e) => setGlobalFilter(e.target.value)}
                                className="h-8 w-full sm:w-64"
                            />
                        </div>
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
                                {(loadingClasses || loadingClassResults) ? (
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

            <AlertDialog open={archiveDialogOpen} onOpenChange={setArchiveDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the results
                            and remove all associated data.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
                        <Button
                            onClick={handleArchive}
                            className="bg-destructive cursor-pointer text-white hover:bg-destructive/90"
                        >
                            Delete
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
