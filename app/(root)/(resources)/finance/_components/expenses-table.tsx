"use client"

import React, {useState} from 'react'
import {Expense} from "@/types/utils";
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
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {Button} from "@/components/ui/button";
import {ChevronLeft, ChevronRight, FileTextIcon} from "lucide-react";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import {Card} from "@/components/ui/card";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Input} from "@/components/ui/input";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {useQuery} from "@tanstack/react-query";
import {getActiveUserRole, getExpenseRecords, getReceiptByKey} from "@/lib/actions/db-queries";
import {useAuthStore} from "@/lib/store/auth-store";
import {capitalizeFirstLetter, formatAmount, formatDate, isRole} from "@/lib/utils";
import CustomLoader from "@/components/custom-loader";
import {TableSkeleton} from "@/components/global-skeletons";
import {Role} from "@/lib/sidebar-data";

const ExpensesTable = ({orgId}: { orgId?: string }) => {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [selectedReceiptKey, setSelectedReceiptKey] = useState<string | null>(null)
    const [openPreview, setOpenPreview] = useState(false);
    const [pendingAction, setPendingAction] = useState<{
        id: string;
        type: string;
    } | null>(null);

    const userId = useAuthStore((state) => state.user?.id)

    const {data: role} = useQuery({
        queryKey: ["user_role", orgId, userId],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!userId && !!orgId,
    })
    const user_role: Role = isRole(role) ? role : "user"
    const isAllowed = user_role === "admin" || user_role === "accountant"

    const {data: expenseRecord = [], isLoading: loadingExpenseRecords} = useQuery({
        queryKey: ["records", orgId, "expense-record"],
        queryFn: getExpenseRecords,
        enabled: isAllowed && !!orgId,
        staleTime: 1000 * 60 * 60 * 24,
    })

    const {data: receipt, isLoading: loadingReceipt} = useQuery({
        queryKey: ['receipt', orgId, selectedReceiptKey],
        queryFn: ({queryKey}) => {
            const key = queryKey[1];
            if (!key || typeof key !== "string") return Promise.resolve([]);
            return getReceiptByKey(key)
        },
        enabled: !!selectedReceiptKey && !!orgId,
        staleTime: Infinity,
    })

    const handleAction = React.useCallback((feeId: string, action: string, receiptKey: string) => {
        if (action === "view") {
            setPendingAction({id: feeId, type: "view"});
            setSelectedReceiptKey(receiptKey);
            setOpenPreview(true)
        }
        setTimeout(() => {
            setPendingAction(null);
        }, 1000);
    }, []);

    const isRecordBusy = (expenseId: string) => pendingAction?.id === expenseId;

    const columns: ColumnDef<Expense>[] = [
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
            header: "Type",
            cell: ({row}) => {
                const name = row.getValue("name") as string
                return (
                    <span className="font-medium truncate">{capitalizeFirstLetter(name)}</span>
                )
            },
        },
        {
            accessorKey: "amount",
            header: "Amount (Tshs)",
            cell: ({row}) => {
                const amount = row.getValue("amount") as number
                return (
                    <span className="font-medium">{formatAmount(amount)}</span>
                )
            },
        },
        {
            accessorKey: "expenseDate",
            header: "Date",
            cell: ({row}) => {
                const expenseDate = new Date(row.getValue("expenseDate"))
                return (
                    <span className="font-medium truncate">{formatDate(expenseDate)}</span>
                )
            },
        },
        {
            id: "actions",
            cell: ({row}) => {
                const busy = isRecordBusy(row.original.id);

                return (
                    <TooltipProvider>
                        <div className="flex gap-1 text-right">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="cursor-pointer h-8 w-8"
                                        onClick={() => handleAction(row.original.id, "view", row.original.receiptKey)}
                                        disabled={loadingReceipt || busy}
                                    >
                                        <FileTextIcon className="size-4"/>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>View Receipt</TooltipContent>
                            </Tooltip>
                        </div>
                    </TooltipProvider>
                );
            },
        },
    ];

    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data: expenseRecord,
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
        <>
            <Dialog open={openPreview} onOpenChange={setOpenPreview}>
                <DialogContent className="max-w-5xl w-[90vw] max-sm:rounded-lg">
                    <DialogHeader>
                        <DialogTitle>Receipt Preview</DialogTitle>
                        <DialogDescription></DialogDescription>
                    </DialogHeader>
                    <div className="border rounded-md p-2 overflow-auto max-h-[70vh]">
                        {receipt ? (
                            <iframe
                                src={receipt}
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

            <Card>
                <div className="w-full space-y-4 p-4">
                    <div>
                        <h1 className="text-3xl font-bold">Expense Records</h1>
                        <p className="text-muted-foreground">All expense records</p>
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
                                {loadingExpenseRecords ? (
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
export default ExpensesTable
