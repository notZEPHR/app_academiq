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
import {ChevronLeft, ChevronRight, NotebookPen,} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Badge} from "@/components/ui/badge";
import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {AttendanceStatus, ChildAttendance, NoteType} from "@/types/utils";
import {attendanceStatusConfig, noteTypeConfig} from "@/constants/utils";
import {DatePicker} from "@/components/date-picker";
import {getAllChildren, getChildAttendance} from "@/lib/actions/db-queries";
import {useQuery} from "@tanstack/react-query";
import {Skeleton} from "@/components/ui/skeleton";
import {TableSkeleton} from "@/components/global-skeletons";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {Dialog, DialogContent, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {Textarea} from "@/components/ui/textarea";
import {useOrganization} from "@/components/providers/organization-provider";


function StatusBadge({status}: { status: AttendanceStatus }) {
    const config = attendanceStatusConfig[status];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

function NoteTypeBadge({type}: { type: string }) {
    const config = noteTypeConfig[type as NoteType];
    return (
        <Badge variant="outline" className={cn("badge", config.className)}>
            {config.label}
        </Badge>
    )
}

export default function ChildAttendanceTable() {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [selectedChildId, setSelectedChildId] = useState<string | undefined>();
    const [selectedChildClassId, setSelectedChildClassId] = useState<string | undefined>();
    const [selectedDate, setSelectedDate] = useState<string | undefined>();
    const [noteRow, setNoteRow] = useState<ChildAttendance | null>(null);
    const [noteDialogOpen, setNoteDialogOpen] = useState(false);
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id

    const {data: allChildren, isLoading: loadingChildren} = useQuery({
        queryKey: ['children', orgId],
        queryFn: getAllChildren,
        enabled: !!orgId,
        staleTime: Infinity,
    })

    const children = useMemo(() => (allChildren ?? []).flatMap(child => (
        child.children.map((c) => ({
            id: c.id,
            name: c.name,
            classId: c.classId,
            classname: c.classname,
        }))
    )), [allChildren])

    React.useEffect(() => {
        if (children?.length && !selectedChildId) {
            setSelectedChildId(children[0]?.id);
            setSelectedChildClassId(children[0]?.classId);
        }
        if (!selectedDate) {
            setSelectedDate(new Date().toISOString().split("T")[0]);
        }
    }, [children, selectedChildId, selectedDate]);

    const {data: childAttendance, isLoading: loadingChildAttendance} = useQuery({
        queryKey: ['class-attendance', orgId, selectedChildId, selectedChildClassId, selectedDate],
        queryFn: ({queryKey}) => {
            const id = queryKey[1];
            const classId = queryKey[2];
            const date = queryKey[3];
            if (!id || typeof id !== "string" || !classId || typeof classId !== "string") return Promise.resolve([]);
            return getChildAttendance({id, classId, date});
        },
        enabled: !!selectedChildId && !!selectedChildClassId && !!orgId,
        staleTime: 24 * 60 * 60 * 1000,
    })

    const tableData = useMemo(
        () => childAttendance ?? [],
        [childAttendance]
    )

    const tableState = useMemo(
        () => ({
            sorting,
            rowSelection,
            globalFilter,
        }),
        [sorting, rowSelection, globalFilter]
    )

    const handleNote = React.useCallback((row: ChildAttendance) => {
        setNoteRow(row);
        setNoteDialogOpen(true);
    }, []);

// Define columns outside, actions will be added inside component
    const columns: ColumnDef<ChildAttendance>[] = useMemo(() => [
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
            header: "Student Name",
            cell: ({row}) => {
                const name = row.getValue("name") as string;
                return (
                    <span className="font-medium truncate">{capitalizeFirstLetter(name)}</span>
                )
            },
        },
        {
            accessorKey: "date",
            header: "Attendance Date",
            cell: ({row}) => (
                <span className="font-medium">{row.getValue("date")}</span>
            ),
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({row}) => <StatusBadge status={row.getValue("status")}/>,
        },
        {
            id: "actions",
            cell: ({row}) => {
                return (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="cursor-pointer h-8 w-8"
                                    onClick={() => handleNote(row.original)}
                                    disabled={!row.original.notes}
                                >
                                    <NotebookPen
                                        className={`h-4 w-4 ${row.original.notes && "stroke-emerald-500"}`}/>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                Notes
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                );
            },
        },
    ], [handleNote]);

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
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
                <p className="text-muted-foreground">
                    Track and manage your children&apos;s attendance
                </p>
            </div>

            {/* Student Note Dialog */}
            <Dialog
                open={noteDialogOpen}
                onOpenChange={(open) => {
                    setNoteDialogOpen(open);
                }}
            >
                <DialogContent className="rounded-lg p-6 max-w-3xl space-y-4">
                    <DialogHeader>
                        <DialogTitle>{`Note for ${capitalizeFirstLetter(noteRow?.name)}`}</DialogTitle>
                    </DialogHeader>

                    <Textarea
                        value={noteRow?.notes?.text}
                        className="min-h-[120px]"
                        readOnly
                    />

                    <div className="flex items-center justify-start gap-5">
                        <NoteTypeBadge type={noteRow?.notes?.type ?? "neutral"}/>
                        <Badge
                            variant="outline"
                            className="badge"
                        >
                            Recorded by {capitalizeFirstLetter(noteRow?.notes?.teacher ?? "")}
                        </Badge>
                    </div>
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
                        <div className="flex gap-4">
                            {loadingChildren ? (
                                <Skeleton className="h-9 w-[70px] px-4 space-x-2"/>
                            ) : (
                                <Select
                                    value={selectedChildId ?? ""}
                                    onValueChange={(id) => {
                                        const child = children.find(c => c.id === id);
                                        setSelectedChildId(id);
                                        setSelectedChildClassId(child?.classId);
                                    }}
                                    disabled={allChildren?.length === 0 || !allChildren}
                                >
                                    <SelectTrigger className="h-9 w-fit px-4 space-x-2">
                                        <SelectValue
                                            placeholder={allChildren?.length ? "Select Child" : "No Children Found"}/>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {loadingChildren ? (
                                            <SelectItem value="loading" disabled>
                                                Loading...
                                            </SelectItem>
                                        ) : (
                                            children.map((c) => (
                                                <SelectItem key={c.id} value={c.id}>
                                                    {capitalizeFirstLetter(c.name)}
                                                </SelectItem>
                                            ))
                                        )}
                                    </SelectContent>
                                </Select>
                            )}
                            <DatePicker
                                value={
                                    selectedDate
                                        ? new Date(`${selectedDate}T00:00:00`)
                                        : undefined
                                }
                                onChange={(date) => {
                                    if (!date) {
                                        setSelectedDate(undefined)
                                        return
                                    }

                                    const year = date.getFullYear()
                                    const month = String(date.getMonth() + 1).padStart(2, "0")
                                    const day = String(date.getDate()).padStart(2, "0")

                                    setSelectedDate(`${year}-${month}-${day}`)
                                }}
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
                                {(loadingChildren || loadingChildAttendance) ? (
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
