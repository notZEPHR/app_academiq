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
import {useState} from "react";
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
import {ChevronLeft, ChevronRight, FileTextIcon, Plus,} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Badge} from "@/components/ui/badge";
import {capitalizeFirstLetter, cn} from "@/lib/utils";
import {Status} from "@/types/utils";
import {statusConfig} from "@/constants/utils";
import AddTeacherForm from "./add-teacher-form";
import Link from "next/link";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {TableSkeleton} from "@/components/global-skeletons";
import {useQuery} from "@tanstack/react-query";
import {getAllTeachers} from "@/lib/actions/db-queries";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrganization} from "@/components/providers/organization-provider";

type TeacherRow = {
    id: string;
    name: string;
    email: string;
    department: string;
    subjects: string | string[];
    status: Status;
}

function StatusBadge({status}: { status: Status }) {
    const config = statusConfig[status];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

const columns: ColumnDef<TeacherRow>[] = [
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
        accessorKey: "email",
        header: "Email",
        cell: ({row}) => (
            <span className="font-medium">{row.getValue("email")}</span>
        ),
    },
    {
        accessorKey: "department",
        header: "Department ",
        cell: ({row}) => (
            <span className="font-medium">{capitalizeFirstLetter(row.getValue("department"))}</span>
        ),
    },
    {
        accessorKey: "subjects",
        header: "Subjects",
        cell: ({row}) => {
            const value: string | string[] = row.getValue("subjects");
            return (
                <span className="font-medium truncate">
                    {value.length === 0 ? (
                        "Not Assigned"
                    ) : (
                        Array.isArray(value) ? value.map(capitalizeFirstLetter).join(", ") : capitalizeFirstLetter(value)
                    )}
                </span>
            )
        },
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({row}) => <StatusBadge status={row.getValue("status")}/>,
    },
    {
        id: "actions",
        cell: ({row}) => (
            <TooltipProvider>
                <div className="flex gap-1 text-right">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="outline" asChild>
                                <Link href={`/teachers/${row.original.id}`}>
                                    <FileTextIcon className="size-4"/>
                                </Link>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>View Receipt</TooltipContent>
                    </Tooltip>
                </div>
            </TooltipProvider>
        ),
    },
];

export default function TeachersTable() {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id

    const {data: allTeachers, isLoading} = useQuery({
        queryKey: ['teachers', orgId],
        queryFn: getAllTeachers,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data: allTeachers ?? [],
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

            const subjectsStr = Array.isArray(row.original.subjects)
                ? row.original.subjects.join(" ").toLowerCase()
                : (row.original.subjects || "").toLowerCase();

            return (
                row.original.name.toLowerCase().includes(search) ||
                row.original.email.toLowerCase().includes(search) ||
                row.original.department.toLowerCase().includes(search) ||
                subjectsStr.includes(search)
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
                    <h1 className="text-3xl font-bold tracking-tight">Teachers</h1>
                    <p className="text-muted-foreground">
                        Manage all teachers in your school
                    </p>
                </div>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button className="cursor-pointer" disabled={!isOnline}>
                            {!isOnline ? (
                                <p className="text-xs text-yellow-600 font-medium">
                                    Network error
                                </p>
                            ) : (
                                <>
                                    <Plus className="h-4 w-4"/>
                                    <span className="action-btn">Add Teacher</span>
                                </>
                            )}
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
        </div>
    );
}
