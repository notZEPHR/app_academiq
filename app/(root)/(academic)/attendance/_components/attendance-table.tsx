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
import {Calendar, ChevronLeft, ChevronRight, NotebookPen, Pencil, Trash2,} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Badge} from "@/components/ui/badge";
import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {AttendanceStatus, NoteType} from "@/types/utils";
import {attendanceStatusConfig, noteTypeConfig} from "@/constants/utils";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {Textarea} from "@/components/ui/textarea";
import {useQuery} from "@tanstack/react-query";
import {getAllClasses, getClassAttendance} from "@/lib/actions/db-queries";
import {TableSkeleton} from "@/components/global-skeletons";
import AddAttendanceForm from "@/app/(root)/(academic)/attendance/_components/add-attendance-form";
import {DatePicker} from "@/components/date-picker";
import EditAttendanceForm from "@/app/(root)/(academic)/attendance/_components/edit-attendance-form";
import {Skeleton} from "@/components/ui/skeleton";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";


type AttendanceRow = {
    id: string,
    date: string,
    classname: string,
    studentId: string,
    studentName: string,
    status: AttendanceStatus,
    note: {
        id: string,
        text: string,
        type: string,
        teacher: string,
    }
}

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

export default function AttendanceTable({user_role}: { user_role: string }) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [isFormComplete, setIsFormComplete] = useState(false);
    const [editingRow, setEditingRow] = useState<AttendanceRow | null>(null);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [noteRow, setNoteRow] = useState<AttendanceRow | null>(null);
    const [noteDialogOpen, setNoteDialogOpen] = useState(false);
    const [isEditFormComplete, setIsEditFormComplete] = useState(false);
    const [selectedClassId, setSelectedClassId] = useState<string | undefined>();
    const [selectedDate, setSelectedDate] = useState<string | undefined>();
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id

    const {data: allClasses, isLoading: loadingClasses} = useQuery({
        queryKey: ['all-classes', orgId],
        queryFn: getAllClasses,
        enabled: !!orgId,
        staleTime: 24 * 60 * 60 * 1000,
    })

    const classes = useMemo(() => (allClasses ?? []).map((cls) => ({
        id: cls.id,
        name: cls.name,
    })), [allClasses])

    React.useEffect(() => {
        if (allClasses?.length && !selectedClassId) {
            setSelectedClassId(allClasses[0]?.id);
        }
        if (!selectedDate) {
            setSelectedDate(new Date().toISOString().split("T")[0]);
        }
    }, [allClasses, selectedClassId, selectedDate]);

    const {
        data: rawTableData,
        isLoading: loadingClassAttendance,
    } = useQuery({
        queryKey: ['class-attendance', orgId, selectedClassId, selectedDate],
        queryFn: ({queryKey}) => {
            const id = queryKey[1];
            const date = queryKey[2];
            if (!id || typeof id !== "string") return Promise.resolve([]);
            return getClassAttendance({id, date});
        },
        enabled: !!selectedClassId && !!orgId,
        staleTime: 24 * 60 * 60 * 1000,
        select: (data) =>
            data.flatMap((attendance) =>
                attendance.students.map((student) => ({
                    id: attendance.id,
                    date: attendance.date,
                    classname: attendance.classname,
                    studentId: student.id,
                    studentName: student.name,
                    status: student.status,
                    note: student.notes
                }))
            )
    })

    const tableData = useMemo(
        () => rawTableData ?? [],
        [rawTableData]
    )

    const tableState = useMemo(
        () => ({
            sorting,
            rowSelection,
            globalFilter,
        }),
        [sorting, rowSelection, globalFilter]
    )

    // const handleAction = React.useCallback(() => {
    //     setDeleteDialogOpen(true);
    // }, []);
    //
    // const handleDelete = () => {
    //     toast.success("The attendance has been deleted.");
    //     setDeleteDialogOpen(false);
    // }

    const handleEdit = React.useCallback((row: AttendanceRow) => {
        setEditingRow(row);
        setEditDialogOpen(true);
    }, []);

    const handleNote = React.useCallback((row: AttendanceRow) => {
        setNoteRow(row);
        setNoteDialogOpen(true);
    }, []);

    const columns: ColumnDef<AttendanceRow>[] = useMemo(() => [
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
            cell: ({row}) => {
                const name = row.getValue("studentName") as string;
                return (
                    <span className="font-medium truncate">{capitalizeFirstLetter(name)}</span>
                );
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
            cell: ({row}) => {
                const status = row.getValue("status") as AttendanceStatus;
                return <StatusBadge status={status}/>;
            },
        },
        {
            id: "actions",
            cell: ({row}) => {
                return (
                    <TooltipProvider>
                        <div className="flex justify-end gap-1 text-right">
                            {user_role === "teacher" && (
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
                            )}

                            {user_role === "admin" && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            className="cursor-pointer h-8 w-8 text-destructive hover:bg-destructive hover:text-white"
                                            disabled
                                            // onClick={handleAction}
                                        >
                                            <Trash2 className="size-4"/>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>Delete</TooltipContent>
                                </Tooltip>
                            )}
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="cursor-pointer h-8 w-8"
                                        onClick={() => handleNote(row.original)}
                                        disabled={!row.original.note}
                                    >
                                        <NotebookPen
                                            className={`h-4 w-4 ${row.original.note && "stroke-emerald-500"}`}/>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    Notes
                                </TooltipContent>
                            </Tooltip>
                        </div>
                    </TooltipProvider>
                );
            },
        },
    ], [handleEdit, handleNote, user_role]);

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
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
                    <p className="text-muted-foreground">
                        Track and manage student attendance
                    </p>
                </div>
                {user_role === "teacher" && (
                    <>
                        <Dialog
                            onOpenChange={(open) => {
                                if (!open) {
                                    setIsFormComplete(false);
                                }
                            }}
                        >
                            <DialogTrigger asChild>
                                <Button className="cursor-pointer"
                                        disabled={loadingClasses || loadingClassAttendance || tableData.length > 0 || !isOnline}>
                                    {!isOnline ? (
                                        <p className="text-xs text-yellow-600 font-medium">
                                            Network error
                                        </p>
                                    ) : (
                                        <>
                                            <Calendar className="h-4 w-4"/>
                                            <span className="action-btn">Mark Attendance</span>
                                        </>
                                    )}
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
                                {selectedClassId && editingRow ? (
                                    <EditAttendanceForm
                                        classId={selectedClassId}
                                        className="shadow-none bg-transparent"
                                        initialData={editingRow}
                                        onCompleteChange={setIsEditFormComplete}
                                    />
                                ) : null}
                            </DialogContent>
                        </Dialog>
                    </>
                )}

                {/* Student Note Dialog */}
                <Dialog
                    open={noteDialogOpen}
                    onOpenChange={(open) => {
                        setNoteDialogOpen(open);
                    }}
                >
                    <DialogContent className="rounded-lg p-6 max-w-3xl space-y-4">
                        <DialogHeader>
                            <DialogTitle>{`Note for ${capitalizeFirstLetter(noteRow?.studentName ?? "")}`}</DialogTitle>
                        </DialogHeader>

                        <Textarea
                            value={noteRow?.note.text ?? ""}
                            className="min-h-[120px]"
                            readOnly
                        />

                        <div className="flex items-center justify-start gap-5">
                            <NoteTypeBadge type={noteRow?.note.type ?? "neutral"}/>
                            <Badge
                                variant="outline"
                                className="badge"
                            >
                                Recorded by {capitalizeFirstLetter(noteRow?.note.teacher ?? "")}
                            </Badge>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>


            {/*<AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>*/}
            {/*    <AlertDialogContent>*/}
            {/*        <AlertDialogHeader>*/}
            {/*            <AlertDialogTitle>Are you sure?</AlertDialogTitle>*/}
            {/*            <AlertDialogDescription>*/}
            {/*                This action cannot be undone. This will permanently delete the*/}
            {/*                attendance and remove all associated data.*/}
            {/*            </AlertDialogDescription>*/}
            {/*        </AlertDialogHeader>*/}
            {/*        <AlertDialogFooter>*/}
            {/*            <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>*/}
            {/*            <AlertDialogAction*/}
            {/*                onClick={handleDelete}*/}
            {/*                className="bg-destructive cursor-pointer text-white hover:bg-destructive/90"*/}
            {/*            >*/}
            {/*                Delete*/}
            {/*            </AlertDialogAction>*/}
            {/*        </AlertDialogFooter>*/}
            {/*    </AlertDialogContent>*/}
            {/*</AlertDialog>*/}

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
                                {(loadingClasses || loadingClassAttendance) ? (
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
        </div>
    );
}
