"use client";

import {Card, CardDescription, CardTitle} from "@/components/ui/card";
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import {Ban, Bell, Check, ChevronLeft, ChevronRight, Plus} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {useRouter} from "next/navigation";
import {Organization} from "better-auth/client";
import SendInvitationForm from "./send-invitation-form";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {authClient} from "@/lib/auth/auth-client";
import {toast} from "sonner";
import {Invitation} from "@/types/utils";
import {useAuthStore} from "@/lib/store/auth-store";
import CustomLoader from "@/components/custom-loader";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {acceptUserInvitation, cancelUserInvitation, rejectUserInvitation} from "@/lib/actions/user-actions";

interface InvitationData {
    organizations?: Organization[]
    data?: Invitation[]
    total?: number,
}

export default function InvitationsTable({organizations, data, total}: InvitationData) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [isFormComplete, setIsFormComplete] = useState(false);
    // const [loading, setLoading] = useState(false);
    const [action, setAction] = useState<"accept" | "reject" | "cancel" | null>(null);
    const router = useRouter();

    const role = useAuthStore((state) => state.user?.userRole)

    const queryClient = useQueryClient();

    const {mutate: cancelInvitation, isPending: cancelingInvitation} = useMutation({
        mutationFn: (invitationId: string) => cancelUserInvitation({invitationId}),
        mutationKey: ["cancel-invitations"],
        onMutate: () => setAction("cancel"),
        onSuccess: () => {
            setAction(null)
            toast.success("Invitation cancelled")
            queryClient.invalidateQueries({
                queryKey: ["invitations"]
            })
        },
        onError: (error) => {
            toast.error(error.message || "Failed to cancel invitation");
        }
    })
    const handleCancelInvitation = ({invitationId}: { invitationId: string }) => {
        cancelInvitation(invitationId)
    }

    const {mutate: rejectInvitation, isPending: rejectingInvitation} = useMutation({
        mutationFn: (invitationId: string) => rejectUserInvitation({invitationId}),
        mutationKey: ["reject-invitations"],
        onMutate: () => setAction("reject"),
        onSuccess: () => {
            setAction(null)
            toast.success("Invitation rejected");
            queryClient.invalidateQueries({
                queryKey: ["invitations"]
            })
        },
        onError: (error) => {
            toast.error(error.message || "Failed to reject invitation");
        }
    })
    const handleRejectInvitation = ({invitationId}: { invitationId: string }) => {
        rejectInvitation(invitationId)
    }

    const {mutate: acceptInvitation} = useMutation({
        mutationFn: (invitationId: string) => acceptUserInvitation({invitationId}),
        mutationKey: ["accept-invitations"],
        onMutate: () => setAction("accept"),
        onSuccess: async (organizationId) => {
            setAction(null)
            await authClient.organization.setActive({
                organizationId
            })
            toast.success("Invitation accepted")
            queryClient.invalidateQueries({
                queryKey: ["invitations"]
            })
        },
        onError: (error) => {
            toast.error(error.message || "Failed to accept invitation");
        }
    })
    const handleAcceptInvitation = ({invitationId}: { invitationId: string }) => {
        acceptInvitation(invitationId)
    }

    const isAction = !!action

    const columns: ColumnDef<Invitation>[] = [
        {
            accessorKey: "email",
            header: "Email",
            cell: ({row}) => (
                <span className="font-medium">{row.getValue("email")}</span>
            )
        },
        {
            accessorKey: "role",
            header: "Role",
            cell: ({row}) => (
                <span className="font-medium">{row.getValue("role")}</span>
            )
        },
        {
            accessorKey: "createdAt",
            header: "Sent",
            cell: ({row}) => {
                const date = row.getValue("createdAt") as Date;

                return (
                    <time dateTime={date.toISOString()} className="font-medium">
                        {date.toLocaleDateString()}
                    </time>
                )
            }
        },
        {
            accessorKey: "expiresAt",
            header: "Expires",
            cell: ({row}) => {
                const date = row.getValue("expiresAt") as Date;

                return (
                    <time dateTime={date.toISOString()} className="font-medium">
                        {date.toLocaleDateString()}
                    </time>
                )
            }
        },
        {
            id: "actions",
            cell: ({row}) => {
                const invitationId = row.original.id;
                const organizationId = row.original.organizationId

                return (
                    <AlertDialog>
                        <TooltipProvider>
                            <div className="flex gap-1 justify-evenly">
                                {role !== "admin" && (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="outline"
                                                onClick={() => handleAcceptInvitation({invitationId})}
                                                className="cursor-pointer"
                                                disabled={isAction}
                                            >
                                                {action === "accept" ? (
                                                    <CustomLoader className="border-primary h-5 w-5"/>
                                                ) : (
                                                    <Check className="size-4"/>
                                                )}
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Accept</TooltipContent>
                                    </Tooltip>
                                )}
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <AlertDialogTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className="hover:bg-destructive hover:text-white dark:hover:bg-destructive cursor-pointer"
                                                disabled={isAction}
                                            >
                                                {(action === "cancel" || action === "reject") ? (
                                                    <Ban className="size-4 animate-spin"/>
                                                ) : (
                                                    <Ban className="size-4"/>
                                                )}
                                            </Button>
                                        </AlertDialogTrigger>
                                    </TooltipTrigger>
                                    <TooltipContent>{role === "admin" ? "Cancel" : "Reject"}</TooltipContent>
                                </Tooltip>
                            </div>
                        </TooltipProvider>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>{role === "admin" ? "Cancel Invitation" : "Reject Invitation"}</AlertDialogTitle>
                                <AlertDialogDescription>
                                    {role === "admin"
                                        ? "Are you sure you want to cancel this invitation? This action\n" +
                                        "                                    cannot be undone."
                                        : "Are you sure you want to reject this invitation? This action\n" +
                                        "                                    cannot be undone."}
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel
                                    className="cursor-pointer"
                                    disabled={cancelingInvitation || rejectingInvitation}>{role === "admin" ? "Cancel" : "Reject"}</AlertDialogCancel>
                                <Button
                                    onClick={() =>
                                        role === "admin"
                                            ? handleCancelInvitation({invitationId})
                                            : handleRejectInvitation({invitationId})
                                    }
                                    className="bg-destructive text-white hover:bg-destructive/90 cursor-pointer"
                                    disabled={isAction}
                                >
                                    {role === "admin"
                                        ? cancelingInvitation
                                            ? (
                                                <>
                                                    <CustomLoader className="h-4 w-4"/>
                                                    &nbsp;Canceling...
                                                </>
                                            )
                                            : "Cancel Invitation"
                                        : rejectingInvitation
                                            ? (
                                                <>
                                                    <CustomLoader className="h-4 w-4"/>
                                                    &nbsp;Rejecting...
                                                </>
                                            )
                                            : "Reject Invitation"
                                    }
                                </Button>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )
            }
        },
    ];


    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data: data ?? [],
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
            <Card>
                <div className="flex justify-between p-4">
                    <div className="space-y-2">
                        <CardTitle className="inline-flex gap-2 items-center font-semibold text-2xl">
                            <Bell/> Invitations ({total})
                        </CardTitle>
                        <CardDescription className="text-sm">All your organization subscriptions</CardDescription>
                    </div>
                    {role === "admin" && (
                        <Dialog
                            onOpenChange={(open) => {
                                if (!open) {
                                    setIsFormComplete(false);
                                }
                            }}
                        >
                            <DialogTrigger asChild>
                                <Button className="cursor-pointer">
                                    <Plus className="h-4 w-4"/>
                                    <span className="action-btn">Create Invitation</span>
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-lg p-6 max-w-3xl space-y-4">
                                {!isFormComplete && (
                                    <DialogHeader>
                                        <DialogTitle className="text-3xl">Send Invitation</DialogTitle>
                                        <DialogDescription>
                                            Send invitation to add users to your organization.
                                        </DialogDescription>
                                    </DialogHeader>
                                )}
                                <SendInvitationForm
                                    organizations={organizations}
                                    className="shadow-none bg-transparent"
                                    onCompleteChange={setIsFormComplete}
                                />
                            </DialogContent>
                        </Dialog>
                    )}
                </div>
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
