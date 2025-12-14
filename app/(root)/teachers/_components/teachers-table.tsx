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
import {ChevronLeft, ChevronRight, MoreHorizontal, Pencil, Plus, Trash2,} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Badge} from "@/components/ui/badge";
import {cn} from "@/lib/utils";
import {Status, Teacher} from "@/types/utils";
import {statusConfig} from "@/constants/utils";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";
import AddTeacherForm from "./add-teacher-form";
import Link from "next/link";

type TeachersTable = Omit<
    Teacher,
    | "phone"
    | "gender"
    | "dob"
    | "address"
    | "image"
    | "resume"
    | "headOf"
    | "hireDate"
    | "nida"
>;

function StatusBadge({status}: { status: Status }) {
    const config = statusConfig[status];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

const columns: ColumnDef<TeachersTable>[] = [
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
        accessorKey: "userId",
        header: "User Id",
        cell: ({row}) => (
            <span className="font-medium">{row.getValue("userId")}</span>
        ),
    },
    {
        accessorKey: "name",
        header: "Name",
        cell: ({row}) => (
            <span className="font-medium">{row.getValue("name")}</span>
        ),
    },
    {
        accessorKey: "email",
        header: "Email",
        cell: ({row}) => (
            <span className="font-medium">{row.getValue("email")}</span>
        ),
    },
    {
        accessorKey: "subject",
        header: "Subject ",
        cell: ({row}) => (
            <span className="font-medium">{row.getValue("subject")}</span>
        ),
    },
    {
        accessorKey: "department",
        header: "Department ",
        cell: ({row}) => (
            <span className="font-medium">{row.getValue("department")}</span>
        ),
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({row}) => <StatusBadge status={row.getValue("status")}/>,
    },
    {
        id: "actions",
        cell: ({row}) => (
            <div className="text-right">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="cursor-pointer h-8 w-8">
                            <MoreHorizontal className="h-4 w-4"/>
                            <span className="sr-only">Open menu</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <Link href={`/teachers/${row.original.id}`} className="cursor-pointer">
                                <div className="flex items-center gap-2">
                                    <Pencil className="mr-2 h-4 w-4"/>
                                    <span>Edit</span>
                                </div>
                            </Link>
                        </DropdownMenuItem>
                        {/*<DropdownMenuSeparator/>*/}
                        <DropdownMenuItem className="text-destructive cursor-pointer">
                            <Trash2 className="mr-2 h-4 w-4"/>
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        ),
    },
];

const data: TeachersTable[] = [
    {
        id: "1",
        userId: "001",
        name: "Somoye Ligombela",
        email: "somoyeligombela@gmail.com",
        subject: "Mathematics",
        department: "Science",
        status: "active",
    },

    {
        id: "2",
        userId: "002",
        name: "Nishai Kitwango",
        email: "nishaikitwango@gmail.com",
        subject: "Book-Keeping",
        department: "Business",
        status: "active",
    },

    {
        id: "3",
        userId: "003",
        name: "Asha Bundala",
        email: "ashabundala@gmail.com",
        subject: "Commerce",
        department: "Business",
        status: "active",
    },

    {
        id: "4",
        userId: "004",
        name: "George Kazungu",
        email: "georgekazungu@gmail.com",
        subject: "English",
        department: "Arts",
        status: "suspended",
    },

    {
        id: "5",
        userId: "005",
        name: "Folimbopele Shaiza",
        email: "folimbopeleshaiza@gmail.com",
        subject: "Geography",
        department: "Business",
        status: "active",
    },

    {
        id: "6",
        userId: "006",
        name: "Kabuku Mitungi",
        email: "kabukumitungi@gmail.com",
        subject: "Kiswahili",
        department: "Arts",
        status: "suspended",
    },

    {
        id: "7",
        userId: "007",
        name: "Chanika Chanua",
        email: "chanikachanua@gmail.com",
        subject: "Mathematics",
        department: "Science",
        status: "active",
    },

    {
        id: "8",
        userId: "008",
        name: "Zombi Hajui",
        email: "zombihajui@gmail.com",
        subject: "Civics",
        department: "Arts",
        status: "expelled",
    },
];

export default function TeachersTable() {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");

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
                    <h1 className="text-3xl font-bold tracking-tight">Teachers</h1>
                    <p className="text-muted-foreground">
                        Manage all teachers in your school
                    </p>
                </div>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button className="cursor-pointer">
                            <Plus className="h-4 w-4"/>
                            <span className="action-btn">Add Teacher</span>
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl rounded-lg p-4">
                        <DialogHeader>
                            <DialogTitle></DialogTitle>
                            <DialogDescription></DialogDescription>
                        </DialogHeader>
                        <AddTeacherForm/>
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
