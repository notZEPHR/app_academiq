"use client";

import {Card} from "@/components/ui/card";
import {useMemo, useState} from "react";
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
import {ChevronLeft, ChevronRight, Pencil} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {useQuery} from "@tanstack/react-query";
import {getAllGrades} from "@/lib/actions/db-queries";
import {Grade} from "@/types/utils";
import EditGradesForm from "./edit-grades-form";
import {TableSkeleton} from "@/components/global-skeletons";
import {useNetwork} from "@/components/providers/network-provider";
import {Role} from "@/lib/sidebar-data";
import {useOrganization} from "@/components/providers/organization-provider";

type GradeRow = Grade;

export default function GradesTable({userRole}: { userRole: Role }) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [globalFilter, setGlobalFilter] = useState("");
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isEditFormComplete, setIsEditFormComplete] = useState(false)

    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()

    const orgId = activeOrganization?.id;
    const {data: grades, isLoading} = useQuery({
        queryKey: ["grades", orgId],
        queryFn: getAllGrades,
        enabled: !!orgId,
        staleTime: 5 * 60 * 1000,
    });

    const tableData = useMemo(() => grades ?? [], [grades]);

    const columns: ColumnDef<GradeRow>[] = useMemo(() => [
        {
            accessorKey: "letterGrade",
            header: "Grade",
            cell: ({row}) => (
                <span className="font-medium uppercase">{row.getValue("letterGrade")}</span>
            ),
        },
        {
            accessorKey: "minScore",
            header: "From (%)",
            cell: ({row}) => <span className="font-medium">{row.getValue("minScore")}</span>,
        },
        {
            accessorKey: "maxScore",
            header: "To (%)",
            cell: ({row}) => <span className="font-medium">{row.getValue("maxScore")}</span>,
        },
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
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: (row, _columnId, filterValue) => {
            const search = String(filterValue ?? "").toLowerCase();
            return (
                row.original.letterGrade.toLowerCase().includes(search) ||
                String(row.original.minScore).includes(search) ||
                String(row.original.maxScore).includes(search)
            );
        },
        state: {
            sorting,
            globalFilter,
        },
        initialState: {
            pagination: {pageSize: 10},
        },
    });

    const pageCount = table.getPageCount();
    const currentPage = table.getState().pagination.pageIndex + 1;

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Grades</h1>
                    <p className="text-muted-foreground">
                        {userRole === "admin"
                            ? "Manage your organization grade scale. Changes reflect across results and analytics."
                            : "View grades set by the organization"
                        }
                    </p>
                </div>
                {userRole === "admin" && (
                    <Button
                        className="cursor-pointer"
                        onClick={() => setIsEditOpen(true)}
                        disabled={!isOnline || userRole !== "admin"}
                    >
                        {!isOnline ? (
                            <p className="text-xs text-yellow-600 font-medium">Network error</p>
                        ) : (
                            <>
                                <Pencil className="h-4 w-4"/>
                                <span className="action-btn">Edit Grades</span>
                            </>
                        )}
                    </Button>
                )}
            </div>

            <Card>
                <div className="w-full space-y-4 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
                                    Array.from({length: 8}).map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell colSpan={columns.length}>
                                                <TableSkeleton/>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : table.getRowModel().rows.length ? (
                                    table.getRowModel().rows.map((row) => (
                                        <TableRow key={row.id}>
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
                                            No grades found.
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

            {userRole === "admin" && (
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent className="w-[95vw] sm:max-w-3xl">
                        {!isEditFormComplete && (
                            <DialogHeader className="px-6">
                                <DialogTitle className="text-3xl">Edit Grades</DialogTitle>
                                <DialogDescription>
                                    Update the grade scale used throughout your organization.
                                </DialogDescription>
                            </DialogHeader>
                        )}
                        <EditGradesForm
                            initialData={grades ?? []}
                            onCompleteChange={(complete) => {
                                setIsEditFormComplete(complete);
                                if (complete) {
                                    setTimeout(() => {
                                        setIsEditOpen(false);
                                    }, 2000);
                                }
                            }}
                        />
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}

