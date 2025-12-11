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
import {Calendar, ChevronLeft, ChevronRight} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Badge} from "@/components/ui/badge";
import {cn} from "@/lib/utils";
import {Attendance, AttendanceStatus} from "@/types/utils";
import {attendanceStatusConfig} from "@/constants/utils";
import {useAttendanceStore} from "@/lib/store/attendance-store";
import AddAttendanceForm from "@/app/(root)/attendance/_components/add-attendance-form";

type AttendanceTable = Omit<Attendance, "class">;

function StatusBadge({status}: { status: AttendanceStatus }) {
    const config = attendanceStatusConfig[status];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

const columns: ColumnDef<AttendanceTable>[] = [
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
        header: "Student Name",
        cell: ({row}) => (
            <span className="font-medium">{row.getValue("studentName")}</span>
        ),
    },
    {
        accessorKey: "date",
        header: "Date",
        cell: ({row}) => (
            <span className="font-medium">{row.getValue("date")}</span>
        ),
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({row}) => <StatusBadge status={row.getValue("status")}/>,
    },
];

const data: AttendanceTable[] = [
    {
        id: "1",
        studentName: "Somoye Ligombela",
        date: "12/20/2025",
        status: "present",
    },

    {
        id: "2",
        studentName: "Nishai Kitwango",
        date: "12/20/2025",
        status: "present",
    },

    {
        id: "3",
        studentName: "Asha Bundala",
        date: "12/20/2025",
        status: "present",
    },

    {
        id: "4",
        studentName: "George Kazungu",
        date: "12/20/2025",
        status: "absent",
    },

    {
        id: "5",
        studentName: "Folimbopele Shaiza",
        date: "12/20/2025",
        status: "present",
    },

    {
        id: "6",
        studentName: "Kabuku Mitungi",
        date: "12/20/2025",
        status: "absent",
    },

    {
        id: "7",
        studentName: "Chanika Chanua",
        date: "12/20/2025",
        status: "present",
    },

    {
        id: "8",
        studentName: "Zombi Hajui",
        date: "12/20/2025",
        status: "absent",
    },
];

export default function AttendanceTable() {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [isFormComplete, setIsFormComplete] = useState(false);

    const selectedClass = useAttendanceStore((state) => state.attendance)
    const setAttendance = useAttendanceStore((state) => state.setAttendance)

    const classes = ["7A", "7B", "7C"];

    const table = useReactTable({
        data,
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
                    <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
                    <p className="text-muted-foreground">
                        Track and manage student attendance
                    </p>
                </div>
                <Dialog onOpenChange={(open) => {
                    if (!open) {
                        setIsFormComplete(false);
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button className="cursor-pointer">
                            <Calendar className="mr-2 h-4 w-4"/>
                            Mark Attendance
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-lg p-6 max-w-3xl space-y-4">
                        {!isFormComplete && (
                            <DialogHeader className="space-y-1">
                                <DialogTitle>Mark Attendance</DialogTitle>
                                <DialogDescription>
                                    Choose a class, optionally set a default status, then mark each
                                    student.
                                </DialogDescription>
                            </DialogHeader>
                        )}
                        <AddAttendanceForm
                            classes={classes}
                            className="shadow-none bg-transparent"
                            onCompleteChange={setIsFormComplete}
                        />
                    </DialogContent>
                </Dialog>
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
                        <Select value={selectedClass} onValueChange={setAttendance}>
                            <SelectTrigger className="h-8 w-fit px-4 space-x-2">
                                <SelectValue placeholder="Select Class"/>
                            </SelectTrigger>
                            <SelectContent>
                                {classes.map((cls) => (
                                    <SelectItem key={cls} value={cls}>
                                        {cls}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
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
                                {table.getRowModel().rows.length ? (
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
