"use client";

import {Card, CardDescription, CardTitle} from "@/components/ui/card";
import {useCallback, useMemo, useState} from "react";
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
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {acceptUserInvitation, cancelUserInvitation, rejectUserInvitation} from "@/lib/actions/user-actions";
import {getActiveUserRole, getUserInvitations} from "@/lib/actions/db-queries";
import {TableSkeleton} from "@/components/global-skeletons";
import {Role} from "@/lib/sidebar-data";
import {capitalizeFirstLetter, cn, isRole} from "@/lib/utils";
import {useNetwork} from "@/components/providers/network-provider";
import {useOrgStore} from "@/lib/store/organization-store";
import {invitationStatusConfig} from "@/constants/utils";
import {Badge} from "@/components/ui/badge";
import {InvitationStatus} from "better-auth/client";
import {useOrganization} from "@/components/providers/organization-provider";

function StatusBadge({status}: { status: InvitationStatus }) {
    const config = invitationStatusConfig[status];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

export default function InvitationsTable({orgId}: { orgId?: string }) {
    const {activeOrganization} = useOrganization()
    const isOrgLoading = useOrgStore((state) => state.isLoading)
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [isFormComplete, setIsFormComplete] = useState(false);
    const [action, setAction] = useState<"accept" | "reject" | "cancel" | null>(null);
    const {isOnline} = useNetwork();

    const userId = useAuthStore((state) => state.user?.id)

    const {data: role} = useQuery({
        queryKey: ["user_role", orgId, userId],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!userId && !!orgId,
    })

    const user_role = useMemo<Role>(() => isRole(role) ? role : "user", [role])

    const queryClient = useQueryClient();
    const {data: invitations = [], isLoading: invitationsLoading} = useQuery({
        queryKey: ["invitations", orgId],
        queryFn: getUserInvitations,
        staleTime: 7 * 24 * 60 * 60 * 1000,
        enabled: user_role === "admin" && !!orgId,
    })

    const userInvites = useMemo(() => invitations?.filter(
        invitation => invitation.status === "pending"
    ), [invitations])

    const pendingInvitations = useMemo(() => activeOrganization?.invitations.filter(
        invite => invite.status === "pending"
    ), [activeOrganization])

    const totalInvites = useMemo(() => pendingInvitations?.length ?? 0, [pendingInvitations])
    const totalUserInvites = useMemo(() => userInvites?.length ?? 0, [userInvites])

    const data = user_role === "admin" ? pendingInvitations : userInvites
    const total = user_role === "admin" ? totalInvites : totalUserInvites

    const {mutate: cancelInvitation, isPending: cancelingInvitation} = useMutation({
        mutationFn: (invitationId: string) => cancelUserInvitation({invitationId}),
        mutationKey: ["cancel-invitations", orgId],
        onMutate: () => setAction("cancel"),
        onSuccess: () => {
            setAction(null)
            toast.success("Invitation cancelled")
            queryClient.invalidateQueries({
                queryKey: ["invitations", orgId]
            })
        },
        onError: (error) => {
            toast.error(error.message || "Failed to cancel invitation");
        }
    })
    const handleCancelInvitation = useCallback(({invitationId}: { invitationId: string }) => {
        cancelInvitation(invitationId)
    }, [cancelInvitation,])

    const {mutate: rejectInvitation, isPending: rejectingInvitation} = useMutation({
        mutationFn: (invitationId: string) => rejectUserInvitation({invitationId}),
        mutationKey: ["reject-invitations", orgId],
        onMutate: () => setAction("reject"),
        onSuccess: () => {
            setAction(null)
            toast.success("Invitation rejected");
            queryClient.invalidateQueries({
                queryKey: ["invitations", orgId]
            })
        },
        onError: (error) => {
            toast.error(error.message || "Failed to reject invitation");
        }
    })
    const handleRejectInvitation = useCallback(({invitationId}: { invitationId: string }) => {
        rejectInvitation(invitationId)
    }, [rejectInvitation])

    const {mutate: acceptInvitation} = useMutation({
        mutationFn: (invitationId: string) => acceptUserInvitation({invitationId}),
        mutationKey: ["accept-invitations", orgId],
        onMutate: () => setAction("accept"),
        onSuccess: async (organizationId) => {
            setAction(null)
            await authClient.organization.setActive({
                organizationId
            })
            toast.success("Invitation accepted")
            queryClient.invalidateQueries({
                queryKey: ["invitations", orgId]
            })
        },
        onError: (error) => {
            toast.error(error.message || "Failed to accept invitation");
        }
    })
    const handleAcceptInvitation = useCallback(({invitationId}: { invitationId: string }) => {
        acceptInvitation(invitationId)
    }, [acceptInvitation])

    const isAction = !!action

    const columns = useMemo<ColumnDef<Invitation>[]>(() => [
        {
            accessorKey: "email",
            header: "Email",
            cell: ({row}) => (
                <span className="font-medium">{row.getValue("email")}</span>
            )
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({row}) => {
                const status = row.getValue("status") as InvitationStatus;
                return <StatusBadge status={status}/>;
            },
        },
        {
            accessorKey: "role",
            header: "Role",
            cell: ({row}) => (
                <span className="font-medium">{capitalizeFirstLetter(row.getValue("role"))}</span>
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
                return (
                    <AlertDialog>
                        <TooltipProvider>
                            <div className="flex gap-1 justify-evenly">
                                {user_role !== "admin" && (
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
                                    <TooltipContent>{user_role === "admin" ? "Cancel" : "Reject"}</TooltipContent>
                                </Tooltip>
                            </div>
                        </TooltipProvider>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>{user_role === "admin" ? "Cancel Invitation" : "Reject Invitation"}</AlertDialogTitle>
                                <AlertDialogDescription>
                                    {user_role === "admin"
                                        ? "Are you sure you want to cancel this invitation? This action\n" +
                                        "                                    cannot be undone."
                                        : "Are you sure you want to reject this invitation? This action\n" +
                                        "                                    cannot be undone."}
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel
                                    className="cursor-pointer"
                                    disabled={cancelingInvitation || rejectingInvitation}>{user_role === "admin" ? "Cancel" : "Reject"}</AlertDialogCancel>
                                <Button
                                    onClick={() =>
                                        user_role === "admin"
                                            ? handleCancelInvitation({invitationId})
                                            : handleRejectInvitation({invitationId})
                                    }
                                    className="bg-destructive text-white hover:bg-destructive/90 cursor-pointer"
                                    disabled={isAction}
                                >
                                    {user_role === "admin"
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
    ], [action, isAction, cancelingInvitation, rejectingInvitation, user_role, handleAcceptInvitation, handleCancelInvitation, handleRejectInvitation,])

    const tableData = useMemo(() => data ?? [], [data]);

    const tableState = useMemo(
        () => ({
            sorting,
            rowSelection,
            globalFilter,
        }),
        [sorting, rowSelection, globalFilter]
    )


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
            <Card>
                <div className="flex justify-between p-4">
                    <div className="space-y-2">
                        <CardTitle className="inline-flex gap-2 items-center font-semibold text-2xl">
                            <Bell/> Invitations ({total})
                        </CardTitle>
                        <CardDescription className="text-sm">All your organization subscriptions</CardDescription>
                    </div>
                    {user_role === "admin" && (
                        <Dialog
                            onOpenChange={(open) => {
                                if (!open) {
                                    setIsFormComplete(false);
                                }
                            }}
                        >
                            <DialogTrigger asChild>
                                <Button className="cursor-pointer" disabled={!isOnline}>
                                    {!isOnline ? (
                                        <p className="text-xs text-yellow-600 font-medium">
                                            Network error
                                        </p>
                                    ) : (
                                        <>
                                            <Plus className="h-4 w-4"/>
                                            <span className="action-btn">Create Invitation</span>
                                        </>
                                    )}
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
                                {(invitationsLoading || isOrgLoading) ? (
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
