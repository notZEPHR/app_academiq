"use client"

import {useMemo, useState} from 'react'
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    SortingState,
    useReactTable
} from "@tanstack/react-table";
import {Checkbox} from "@/components/ui/checkbox";
import {Button} from "@/components/ui/button";
import {ChevronLeft, ChevronRight} from "lucide-react";
import {Salary} from "@/types/utils";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import {Card} from "@/components/ui/card";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {useQuery} from "@tanstack/react-query";
import {getSalaryRecordsByCategory} from "@/lib/actions/db-queries";
import {Input} from "@/components/ui/input";
import {TableSkeleton} from "@/components/global-skeletons";
import {capitalizeFirstLetter, formatAmount, formatDate} from "@/lib/utils";

const SalariesTable = ({orgId}: { orgId?: string }) => {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string>("teaching")

    const categories = ["teaching", "non-Teaching"]

    const {data: salaryRecord, isLoading: loadingSalaryRecords} = useQuery({
        queryKey: ["salary-record", orgId, selectedCategory],
        queryFn: ({queryKey}) => {
            const category = queryKey[1];
            if (!category || typeof category !== "string") return Promise.resolve([]);
            return getSalaryRecordsByCategory(category)
        },
        enabled: !!selectedCategory && !!orgId,
        staleTime: 24 * 60 * 60 * 1000,
    })

    const tableData = useMemo(
        () => salaryRecord ?? [],
        [salaryRecord]
    )

    const tableState = useMemo(
        () => ({
            sorting,
            rowSelection,
            globalFilter,
        }),
        [sorting, rowSelection, globalFilter]
    )

    const columns: ColumnDef<Salary>[] = useMemo(() => [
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
            cell: ({row}) => {
                const name = row.getValue("name") as string
                return (
                    <span className="font-medium truncate">{capitalizeFirstLetter(name)}</span>
                )
            },
        },
        {
            accessorKey: "category",
            header: "Staff Type",
            cell: ({row}) => {
                const category = row.getValue("category") as string
                return (
                    <span className="font-medium truncate">{capitalizeFirstLetter(category)}</span>
                )
            },
        },
        {
            accessorKey: "amount",
            header: "Amount",
            cell: ({row}) => {
                const amount = row.getValue("amount") as number
                return (
                    <span className="font-medium">{formatAmount(amount)}</span>
                )
            },
        },
        {
            accessorKey: "paymentDate",
            header: "Payment Date",
            cell: ({row}) => {
                const paymentDate = new Date(row.getValue("paymentDate"))
                return (
                    <span className="font-medium">{formatDate(paymentDate)}</span>
                )
            },
        },
        // {
        //     id: "actions",
        //     cell: ({row}) => {
        //         const busy = isRecordBusy(row.original.id);
        //         const results = "https://ontheline.trincoll.edu/images/bookdown/sample-local-pdf.pdf";
        //
        //         return (
        //             <TooltipProvider>
        //                 <div className="flex gap-1 text-right">
        //                     <Tooltip>
        //                         <TooltipTrigger asChild>
        //                             <Button
        //                                 variant="outline"
        //                                 size="icon"
        //                                 className="cursor-pointer h-8 w-8"
        //                                 onClick={() => handleAction(results, row.original.id, "view")}
        //                                 disabled={busy}
        //                             >
        //                                 {busy && pendingAction?.type === "view" ? (
        //                                     <CustomLoader className="size-3 border-foreground"/>
        //                                 ) : (
        //                                     <FileTextIcon className="size-4"/>
        //                                 )}
        //                             </Button>
        //                         </TooltipTrigger>
        //                         <TooltipContent>View Details</TooltipContent>
        //                     </Tooltip>
        //                 </div>
        //             </TooltipProvider>
        //         );
        //     },
        // },
    ], []);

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
        globalFilterFn: "includesString",
        state: tableState,
        initialState: {
            pagination: {pageSize: 5},
        },
    });

    const pageCount = table.getPageCount();
    const currentPage = table.getState().pagination.pageIndex + 1;

    return (
        <>
            {/*<Dialog open={open} onOpenChange={setOpen}>*/}
            {/*    <DialogContent className="max-w-5xl w-[90vw] max-sm:rounded-lg">*/}
            {/*        <DialogHeader>*/}
            {/*            <DialogTitle></DialogTitle>*/}
            {/*            <DialogDescription></DialogDescription>*/}
            {/*        </DialogHeader>*/}
            {/*        <ReceiptPreview className="contents" document={selectedRecord}/>*/}
            {/*    </DialogContent>*/}
            {/*</Dialog>*/}

            <Card>
                <div className="w-full space-y-4 p-4">
                    <div>
                        <h1 className="text-3xl font-bold">Salaries</h1>
                        <p className="text-muted-foreground">Salary records for all staff</p>
                    </div>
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
                        <div className="flex gap-4">
                            <Select
                                value={selectedCategory ?? ""}
                                onValueChange={setSelectedCategory}
                                disabled={loadingSalaryRecords}
                            >
                                <SelectTrigger className="h-8 w-fit px-4 space-x-2">
                                    <SelectValue placeholder="Select staff"/>
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((c, index) => (
                                        <SelectItem key={index} value={c}>
                                            {c.charAt(0).toUpperCase() + c.slice(1)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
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
                                {loadingSalaryRecords ? (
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
        </>
    )
}
export default SalariesTable
