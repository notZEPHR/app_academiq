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
import {CheckCircle, ChevronLeft, ChevronRight, FileTextIcon, Plus, X,} from "lucide-react";

import {Button} from "@/components/ui/button";
import {Checkbox} from "@/components/ui/checkbox";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Badge} from "@/components/ui/badge";
import {cn} from "@/lib/utils";
import {Application, ApplicationActionType, ApplicationStatus} from "@/types/utils";
import {applicationStatusConfig} from "@/constants/utils";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import CustomLoader from "@/components/custom-loader";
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
import {toast} from "sonner";
import dynamic from "next/dynamic";

const AddStudentForm = dynamic(() => import("./add-student-form"), {ssr: false})

// Extend the application row locally to include guardians for the details view
type AdmissionTable = Application & {
    guardian1: string;
    guardian2: string;
}

function StatusBadge({status}: { status: ApplicationStatus }) {
    const config = applicationStatusConfig[status];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

const data: AdmissionTable[] = [
    {
        id: "1",
        name: "Somoye Ligombela",
        class: "7A",
        applicationDate: "11/28/2025",
        assignee: "Zachariah Benjamin",
        status: "pending",
        guardian1: "John Ligombela",
        guardian2: "Mary Ligombela",
    },
    {
        id: "2",
        name: "Nishai Kitwango",
        class: "7A",
        applicationDate: "11/28/2025",
        assignee: "Zachariah Benjamin",
        status: "accepted",
        guardian1: "Amani Kitwango",
        guardian2: "Asha Kitwango",
    },
    {
        id: "3",
        name: "Asha Bundala",
        class: "7A",
        applicationDate: "11/28/2025",
        assignee: "Zachariah Benjamin",
        status: "accepted",
        guardian1: "Benedict Bundala",
        guardian2: "Neema Bundala",
    },
    {
        id: "4",
        name: "George Kazungu",
        class: "7A",
        applicationDate: "11/28/2025",
        assignee: "Zachariah Benjamin",
        status: "rejected",
        guardian1: "Samson Kazungu",
        guardian2: "Grace Kazungu",
    },
    {
        id: "5",
        name: "Folimbopele Shaiza",
        class: "7A",
        applicationDate: "11/28/2025",
        assignee: "Zachariah Benjamin",
        status: "rejected",
        guardian1: "Mwinyi Shaiza",
        guardian2: "Rehema Shaiza",
    },
    {
        id: "6",
        name: "Kabuku Mitungi",
        class: "7A",
        applicationDate: "11/28/2025",
        assignee: "Zachariah Benjamin",
        status: "pending",
        guardian1: "Hassan Mitungi",
        guardian2: "Zawadi Mitungi",
    },
    {
        id: "7",
        name: "Chanika Chanua",
        class: "7A",
        applicationDate: "11/28/2025",
        assignee: "Zachariah Benjamin",
        status: "accepted",
        guardian1: "Moses Chanika",
        guardian2: "Halima Chanika",
    },
    {
        id: "8",
        name: "Zombi Hajui",
        class: "7A",
        applicationDate: "11/28/2025",
        assignee: "Zachariah Benjamin",
        status: "rejected",
        guardian1: "Steven Hajui",
        guardian2: "Mariam Hajui",
    },
];

export default function AdmissionTable() {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [pendingAction, setPendingAction] = useState<{
        id: string;
        type: ApplicationActionType;
    } | null>(null);
    const [isViewOpen, setIsViewOpen] = useState(false);
    const [selectedApplication, setSelectedApplication] = useState<AdmissionTable | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const isApplicationActionPending = (action: ApplicationActionType, applicationId: string) =>
        pendingAction?.id === applicationId && pendingAction.type === action;

    const isApplicationBusy = (applicationId: string) => pendingAction?.id === applicationId;

    const handleAction = (applicationId: string, actionType: ApplicationActionType) => {
        if (actionType === "view") {
            const app = data.find((a) => a.id === applicationId) || null;
            setSelectedApplication(app);
            setIsViewOpen(true);
            return;
        }

        if (actionType === "reject") {
            setDeleteDialogOpen(true)
        }

        // Simulate async action for accept/reject
        setPendingAction({id: applicationId, type: actionType});
        setTimeout(() => {
            setPendingAction(null);
        }, 1000);
    };

    const handleDelete = () => {
        toast.success("The application has been rejected.");
        setDeleteDialogOpen(false);
    }

    const columns: ColumnDef<AdmissionTable>[] = [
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
                <span className="font-medium">{row.getValue("name")}</span>
            ),
        },
        {
            accessorKey: "class",
            header: "Class",
            cell: ({row}) => (
                <span className="font-medium">{row.getValue("class")}</span>
            ),
        },
        {
            accessorKey: "applicationDate",
            header: "Application Date",
            cell: ({row}) => (
                <span className="font-medium">{row.getValue("applicationDate")}</span>
            ),
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({row}) => <StatusBadge status={row.getValue("status")}/>,
        },
        {
            accessorKey: "assignee",
            header: "Assignee ",
            cell: ({row}) => (
                <span className="font-medium">{row.getValue("assignee")}</span>
            ),
        },
        {
            id: "actions",
            cell: ({row}) => {
                const busy = isApplicationBusy(row.original.id);
                const acceptPending = isApplicationActionPending("accept", row.original.id);
                const rejectPending = isApplicationActionPending("reject", row.original.id);

                return (
                    <TooltipProvider>
                        <div className="flex gap-1 text-right">
                            {row.getValue("status") === "pending" && (
                                <>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="cursor-pointer h-8 w-8"
                                                onClick={() => handleAction(row.original.id, "accept")}
                                                disabled={busy}
                                            >
                                                {acceptPending ? (
                                                    <CustomLoader className="size-3 border-foreground"/>
                                                ) : (
                                                    <CheckCircle className="size-4"/>
                                                )}
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Accept</TooltipContent>
                                    </Tooltip>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="cursor-pointer h-8 w-8 text-destructive hover:bg-destructive hover:text-white"
                                                onClick={() => handleAction(row.original.id, "reject")}
                                                disabled={busy}
                                            >
                                                {rejectPending ? (
                                                    <CustomLoader className="size-3 border-foreground"/>
                                                ) : (
                                                    <X className="size-4"/>
                                                )}
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Reject</TooltipContent>
                                    </Tooltip>
                                </>
                            )}
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="cursor-pointer h-8 w-8"
                                        onClick={() => handleAction(row.original.id, "view")}
                                        disabled={busy}
                                    >
                                        <FileTextIcon className="size-4"/>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>View Details</TooltipContent>
                            </Tooltip>
                        </div>
                    </TooltipProvider>
                )
            },
        },
    ];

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
                    <h1 className="text-3xl font-bold tracking-tight">Admissions</h1>
                    <p className="text-muted-foreground">
                        Manage student admission applications
                    </p>
                </div>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button className="cursor-pointer">
                            <Plus className="h-4 w-4"/>
                            <span className="action-btn">Create Application</span>
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-lg max-w-3xl p-4">
                        <DialogHeader>
                            <DialogTitle></DialogTitle>
                            <DialogDescription></DialogDescription>
                        </DialogHeader>
                        <AddStudentForm/>
                    </DialogContent>
                </Dialog>
            </div>
            {/* View Details Modal */}
            <Dialog open={isViewOpen} onOpenChange={(open) => {
                setIsViewOpen(open);
                if (!open) setSelectedApplication(null);
            }}>
                <DialogContent className="rounded-lg p-6 w-full max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Application Details</DialogTitle>
                        <DialogDescription>{`Full details of ${selectedApplication?.name}'s application`}</DialogDescription>
                    </DialogHeader>
                    {selectedApplication && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <p className="text-sm text-muted-foreground">Applicant Name</p>
                                    <p className="font-medium">{selectedApplication.name}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Class</p>
                                    <p className="font-medium">{selectedApplication.class}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Application Date</p>
                                    <p className="font-medium">{selectedApplication.applicationDate}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Assignee</p>
                                    <p className="font-medium">{selectedApplication.assignee}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-sm text-muted-foreground">Status</p>
                                    <div className="mt-1"><StatusBadge status={selectedApplication.status}/></div>
                                </div>
                            </div>
                            <div className="border-t pt-4">
                                <p className="text-lg text-foreground font-semibold mb-2">Guardians</p>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-xs text-muted-foreground">Guardian 1</p>
                                        <p className="font-medium">{selectedApplication.guardian1}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground">Guardian 2</p>
                                        <p className="font-medium">{selectedApplication.guardian2}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently reject the application.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive cursor-pointer text-white hover:bg-destructive/90"
                        >
                            Reject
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
