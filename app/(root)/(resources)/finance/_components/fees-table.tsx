"use client"

import {Fee} from "@/types/utils";
import React, {useMemo, useState} from "react";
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
import CustomLoader from "@/components/custom-loader";
import {ChevronLeft, ChevronRight, FileTextIcon} from "lucide-react";
import {Card} from "@/components/ui/card";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {useAuthStore} from "@/lib/store/auth-store";
import {useQuery} from "@tanstack/react-query";
import {
    getActiveUserRole,
    getAllClasses,
    getChildrenFeeRecords,
    getClassFeeRecords,
    getReceiptByKey
} from "@/lib/actions/db-queries";
import {TableSkeleton} from "@/components/global-skeletons";
import {capitalizeFirstLetter, formatAmount, formatDate, isRole} from "@/lib/utils";
import {Skeleton} from "@/components/ui/skeleton";
import {Input} from "@/components/ui/input";
import {Role} from "@/lib/sidebar-data";

// function StatusBadge({status}: { status: FeeStatus }) {
//     const config = feeStatusConfig[status];
//     return (
//         <Badge variant="outline" className={cn("border-0", config.className)}>
//             {config.label}
//         </Badge>
//     );
// }

const FeesTable = ({orgId}: { orgId?: string }) => {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [selectedClassId, setSelectedClassId] = useState<string | undefined>();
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

    const {data: allClasses, isLoading: loadingClasses} = useQuery({
        queryKey: ["all-classes", orgId],
        queryFn: getAllClasses,
        enabled: isAllowed && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const classes = useMemo(() => (allClasses ?? []).map((cls) => ({
        id: cls.id,
        name: cls.name,
    })), [allClasses])

    React.useEffect(() => {
        if (allClasses?.length && !selectedClassId) {
            setSelectedClassId(allClasses[0]?.id);
        }
    }, [allClasses, selectedClassId]);

    const {data: classFeeRecords, isLoading: loadingClassFeeRecords} = useQuery({
        queryKey: ["records", orgId, "fee-records", selectedClassId],
        queryFn: ({queryKey}) => {
            const id = queryKey[2];
            if (!id || typeof id !== "string") return Promise.resolve([]);
            return getClassFeeRecords(id)
        },
        enabled: isAllowed && !!selectedClassId && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
    })

    const {data: childFeeRecords, isLoading: loadingChildFeeRecords} = useQuery({
        queryKey: ["records", orgId, "child-fee-records"],
        queryFn: getChildrenFeeRecords,
        enabled: user_role === "parent" && !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000,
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

    const feeRecords = isAllowed ? classFeeRecords : childFeeRecords
    const loadingFeeRecords = isAllowed ? loadingClassFeeRecords : loadingChildFeeRecords

    const tableData = useMemo(
        () => feeRecords ?? [],
        [feeRecords]
    )

    const tableState = useMemo(
        () => ({
            sorting,
            rowSelection,
            globalFilter,
        }),
        [sorting, rowSelection, globalFilter]
    )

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

    const isRecordBusy = React.useCallback((feeId: string) => pendingAction?.id === feeId, [pendingAction?.id]);

    const columns: ColumnDef<Fee>[] = useMemo(() => [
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
            accessorKey: "studentName",
            header: "Student",
            cell: ({row}) => {
                const studentName = row.getValue("studentName") as string;
                return (
                    <span className="font-medium truncate">{capitalizeFirstLetter(studentName)}</span>
                )
            },
        },
        {
            accessorKey: "amount",
            header: "Amount (Tshs)",
            cell: ({row}) => {
                const amount = row.getValue("amount") as number;
                return (
                    <span className="font-medium truncate">{formatAmount(amount)}</span>
                )
            },
        },
        {
            accessorKey: "paymentDate",
            header: "Payment Date",
            cell: ({row}) => {
                const paymentDate = new Date(row.getValue("paymentDate"));
                return (
                    <span className="font-medium truncate">{formatDate(paymentDate)}</span>
                )
            },
        },
        {
            accessorKey: "className",
            header: "Class",
            cell: ({row}) => {
                const className = row.getValue("className") as string;
                return (
                    <span className="font-medium truncate">{capitalizeFirstLetter(className)}</span>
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
    ], [handleAction, isRecordBusy, loadingReceipt]);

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
                        <h1 className="text-3xl font-bold">Fee Records</h1>
                        <p className="text-muted-foreground">All fee payments and records</p>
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
                            {isAllowed && (
                                loadingClasses ? (
                                    <Skeleton className="h-9 w-[70px] px-4 space-x-2"/>
                                ) : (
                                    <Select
                                        value={selectedClassId ?? ""}
                                        onValueChange={setSelectedClassId}
                                        disabled={allClasses?.length === 0}
                                    >
                                        <SelectTrigger className="h-8 w-fit px-4 space-x-2">
                                            <SelectValue placeholder="Select Class"/>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {classes.length === 0 ? (
                                                <SelectItem value="none" disabled>
                                                    No classes found.
                                                </SelectItem>
                                            ) : (
                                                classes.map((c) => (
                                                    <SelectItem key={c.id} value={c.id}>
                                                        {c.name}
                                                    </SelectItem>
                                                ))
                                            )}
                                        </SelectContent>
                                    </Select>
                                )
                            )}
                            <Input
                                placeholder="Search Fee Records..."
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
                                {(loadingClasses || loadingFeeRecords) ? (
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
                            {Array.from({length: Math.min(pageCount, 5)}, (_, i) => i + 1).map(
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

export default FeesTable
