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
import {Calendar, ChevronLeft, ChevronRight, Pencil, Trash2,} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Badge} from "@/components/ui/badge";
import {cn} from "@/lib/utils";
import {Attendance, AttendanceStatus} from "@/types/utils";
import {attendanceStatusConfig} from "@/constants/utils";
import {useAttendanceStore} from "@/lib/store/attendance-store";
import AddAttendanceForm from "./add-attendance-form";
import EditAttendanceForm from "./edit-attendance-form";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {toast} from "sonner";
import {useAuthStore} from "@/lib/store/auth-store";

type AttendanceTable = Omit<Attendance, "class">;

function StatusBadge({status}: { status: AttendanceStatus }) {
    const config = attendanceStatusConfig[status];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

// Define columns outside, actions will be added inside component
const baseColumns: ColumnDef<AttendanceTable>[] = [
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
    const [editingRow, setEditingRow] = useState<AttendanceTable | null>(null);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [isEditFormComplete, setIsEditFormComplete] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);


    const selectedClass = useAttendanceStore((state) => state.attendance);
    const setAttendance = useAttendanceStore((state) => state.setAttendance);
    const role = useAuthStore((state) => state.user?.user_role)

    const classes = ["7A", "7B", "7C"];

    // Helper to convert table row to edit form format
    const getAttendanceDataForEdit = (rowData: AttendanceTable) => {
        // Find all students with the same date to populate the attendance record
        const sameDateRecords = data.filter(d => d.date === rowData.date);
        const attendanceRecord: Record<string, AttendanceStatus> = {};
        const notesRecord: Record<string, string | null> = {};

        sameDateRecords.forEach(record => {
            attendanceRecord[record.studentName] = record.status;
            notesRecord[record.studentName] = null; // Notes not stored in table data
        });

        // Determine class from selected class or infer from data
        const rowClass = selectedClass || classes[0];

        return {
            id: rowData.id,
            class: rowClass,
            date: rowData.date,
            attendance: attendanceRecord,
            notes: notesRecord,
        };
    };

    const handleAction = () => {
        setDeleteDialogOpen(true)
    };

    const handleDelete = () => {
        console.log("The attendance is deleted")
        toast.success("The attendance has been deleted.");
        setDeleteDialogOpen(false);
    }

    const handleEdit = React.useCallback((row: AttendanceTable) => {
        setEditingRow(row);
        setEditDialogOpen(true);
    }, []);

    // Create columns with actions
    const columns: ColumnDef<AttendanceTable>[] = React.useMemo(() => [
        ...baseColumns,
        {
            id: "actions",
            cell: ({row}) => {
                return (
                    <TooltipProvider>
                        <div className="flex justify-end gap-1 text-right">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="cursor-pointer h-8 w-8"
                                        onClick={() => handleEdit(row.original)}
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
                                        onClick={handleAction}
                                    >
                                        <Trash2 className="size-4"/>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>Delete</TooltipContent>
                            </Tooltip>
                        </div>
                    </TooltipProvider>
                );
            },
        },
    ], [handleEdit]);

    // eslint-disable-next-line react-hooks/incompatible-library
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
                <Dialog
                    onOpenChange={(open) => {
                        if (!open) {
                            setIsFormComplete(false);
                        }
                    }}
                >
                    <DialogTrigger asChild>
                        <Button className="cursor-pointer">
                            <Calendar className="h-4 w-4"/>
                            <span className="action-btn">Mark Attendance</span>
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-lg p-6 max-w-3xl space-y-4">
                        {!isFormComplete && (
                            <DialogHeader>
                                <DialogTitle className="text-3xl">Mark Attendance</DialogTitle>
                                <DialogDescription>
                                    Choose a class, optionally set a default status, then mark
                                    each student.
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

                {/* Edit Attendance Dialog */}
                <Dialog
                    open={editDialogOpen}
                    onOpenChange={(open) => {
                        setEditDialogOpen(open);
                        if (!open) {
                            setEditingRow(null);
                            setIsEditFormComplete(false);
                        }
                    }}
                >
                    <DialogContent className="rounded-lg p-6 max-w-3xl space-y-4">
                        {!isEditFormComplete && (
                            <DialogHeader>
                                <DialogTitle className="text-3xl">Edit Attendance</DialogTitle>
                                <DialogDescription>
                                    Update attendance records for the selected date and class.
                                </DialogDescription>
                            </DialogHeader>
                        )}
                        {editingRow && (
                            <EditAttendanceForm
                                classes={classes}
                                className="shadow-none bg-transparent"
                                initialData={getAttendanceDataForEdit(editingRow)}
                                onCompleteChange={(complete) => {
                                    if (complete) {
                                        setIsEditFormComplete(true);
                                        setTimeout(() => {
                                            setEditDialogOpen(false);
                                            setEditingRow(null);
                                            setIsEditFormComplete(false);
                                        }, 2000);
                                    }
                                }}
                            />
                        )}
                    </DialogContent>
                </Dialog>
            </div>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the
                            attendance and remove all associated data.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive cursor-pointer text-white hover:bg-destructive/90"
                        >
                            Delete
                        </AlertDialogAction>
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
