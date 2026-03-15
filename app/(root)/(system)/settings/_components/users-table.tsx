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
import {ChevronLeft, ChevronRight, LogOut, Trash2, UserCheck, UserCog, Users2, UserX} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {Badge} from "@/components/ui/badge";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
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
import {authClient} from "@/lib/auth/auth-client";
import {useRouter} from "next/navigation";
import {toast} from "sonner";
import CustomLoader from "@/components/custom-loader";

type UsersTable = {
    users?: object[],
}

interface UserData {
    data?: UsersTable[]
    total?: number,
    selfId: string,
}


export default function UsersTable({data, total, selfId}: UserData) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [loading, setLoading] = useState(false)
    const router = useRouter();

    const {refetch} = authClient.useSession();
    const handleImpersonateUser = (id: string) => {
        setLoading(true);
        authClient.admin.impersonateUser({
            userId: id,
        }, {
            onError: (error) => {
                setLoading(false)
                toast.error(error.error.message || "Failed to impersonate user");
            },
            onSuccess: () => {
                setLoading(false)
                refetch()
                router.push("/");
                router.refresh()
            }
        })
    }
    const handleRevokeSessions = (id: string) => {
        setLoading(true);
        authClient.admin.revokeUserSessions({
            userId: id,
        }, {
            onError: (error) => {
                toast.error(error.error.message || "Failed to remove user sessions");
            },
            onSuccess: () => {
                setLoading(false)
                toast.success("User sessions revoked");
                router.refresh();
            }
        })
    }
    const handleBanUser = (id: string) => {
        setLoading(true);
        authClient.admin.banUser({
            userId: id,
        }, {
            onError: (error) => {
                toast.error(error.error.message || "Failed to ban user");
            },
            onSuccess: () => {
                setLoading(false);
                toast.success("User banned");
                router.refresh();
            }
        })
    }
    const handleUnBanUser = (id: string) => {
        setLoading(true);
        authClient.admin.unbanUser({
            userId: id,
        }, {
            onError: (error) => {
                toast.error(error.error.message || "Failed to unban user");
            },
            onSuccess: () => {
                setLoading(false)
                toast.success("User unbanned");
                router.refresh();
            }
        })
    }
    const handleDeleteUser = (id: string) => {
        setLoading(true);
        authClient.admin.removeUser({
            userId: id,
        }, {
            onError: (error) => {
                toast.error(error.error.message || "Failed to delete user");
            },
            onSuccess: () => {
                setLoading(false)
                toast.success("User deleted");
                router.refresh();
            }
        })
    }

    const columns: ColumnDef<UsersTable>[] = [
        {
            accessorKey: "name",
            header: "Users",
            cell: ({row}) => (
                <span className="font-medium">{row.getValue("name")}</span>
            ),
        },
        {
            accessorKey: "userRole",
            header: "Role",
            cell: ({row}) => (
                <span className="font-medium">{row.getValue("userRole")}</span>
            ),
        },
        {
            accessorKey: "email",
            header: "Email",
            cell: ({row}) => {
                const email = row.getValue("email") as string;
                const {banned, emailVerified, id} = row.original as {
                    banned: boolean;
                    emailVerified: boolean;
                    id: string;
                }

                return (
                    <div className="flex flex-col gap-2">
                        <span className="font-medium">{email}</span>
                        <div className="flex gap-2">
                            {banned && (
                                <Badge
                                    className="bg-rose-500/15 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400 w-fit pointer-events-none">Banned</Badge>
                            )}
                            {emailVerified ? (
                                <Badge
                                    className="bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 w-fit pointer-events-none">Verified</Badge>
                            ) : (
                                <Badge
                                    className="bg-rose-500/15 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400 w-fit pointer-events-none">Unverified</Badge>
                            )}
                            {selfId === id && (
                                <Badge
                                    className="bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 w-fit pointer-events-none">You</Badge>
                            )}
                        </div>
                    </div>
                )
            },
        },
        {
            accessorKey: "createdAt",
            header: "Created",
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
            id: "actions",
            cell: ({row}) => {
                const {banned, id} = row.original as { banned: boolean, id: string }

                if (selfId !== id) {
                    return (
                        <AlertDialog>
                            <TooltipProvider>
                                <div className="flex gap-1 justify-evenly">
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className="cursor-pointer"
                                                disabled
                                                onClick={() => handleImpersonateUser(id)}
                                            >
                                                <UserCog className="size-4"/>
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Impersonate</TooltipContent>
                                    </Tooltip>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className="cursor-pointer"
                                                disabled={loading}
                                                onClick={() => handleRevokeSessions(id)}
                                            >
                                                <LogOut className="size-4"/>
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Revoke Sessions</TooltipContent>
                                    </Tooltip>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            {!banned ? (
                                                <Button
                                                    variant="outline"
                                                    className="cursor-pointer"
                                                    disabled={loading}
                                                    onClick={() => handleBanUser(id)}
                                                >
                                                    <UserX className="size-4"/>
                                                </Button>
                                            ) : (
                                                <Button
                                                    variant="outline"
                                                    className="cursor-pointer"
                                                    disabled={loading}
                                                    onClick={() => handleUnBanUser(id)}
                                                >
                                                    <UserCheck className="size-4"/>
                                                </Button>
                                            )}
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            {!banned ? (
                                                "Ban User"
                                            ) : (
                                                "Unban User"
                                            )}
                                        </TooltipContent>
                                    </Tooltip>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <AlertDialogTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    className="hover:bg-destructive hover:text-white dark:hover:bg-destructive cursor-pointer"
                                                    disabled={loading}
                                                >
                                                    <Trash2 className="size-4"/>
                                                </Button>
                                            </AlertDialogTrigger>
                                        </TooltipTrigger>
                                        <TooltipContent>Delete User</TooltipContent>
                                    </Tooltip>
                                </div>
                            </TooltipProvider>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Delete User</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Are you sure you want to delete this user? This action cannot be undone.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel className="cursor-pointer"
                                                       disabled={loading}>Cancel</AlertDialogCancel>
                                    <Button
                                        onClick={() => handleDeleteUser(id)}
                                        className="bg-destructive text-white hover:bg-destructive/90 cursor-pointer"
                                    >
                                        {loading
                                            ? (
                                                <>
                                                    <CustomLoader className="h-4 w-4"/>
                                                    &nbsp;Deleting...
                                                </>
                                            ) : "Delete"
                                        }
                                    </Button>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )
                }
            },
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
                <div className="space-y-2 p-4">
                    <CardTitle className="inline-flex gap-2 items-center font-semibold text-2xl">
                        <Users2/> Users ({total})
                    </CardTitle>
                    <CardDescription className="text-sm">Manage all users accounts, roles and
                        permissions</CardDescription>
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
