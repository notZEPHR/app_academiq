"use client";

import {Card, CardDescription, CardTitle} from "@/components/ui/card";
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
import {Building, ChevronLeft, ChevronRight, Plus} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {useAuthStore} from "@/lib/store/auth-store";
import {capitalizeFirstLetter, isRole} from "@/lib/utils";
import {useQuery} from "@tanstack/react-query";
import {getActiveUserRole, getUserOrganizations} from "@/lib/actions/db-queries";
import {Role} from "@/lib/sidebar-data";
import {useNetwork} from "@/components/providers/network-provider";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import NewOrganizationForm from "@/app/(root)/(system)/settings/_components/new-organization-form";
import {TableSkeleton} from "@/components/global-skeletons";
import {useOrgStore} from "@/lib/store/organization-store";

interface Organization {
    id: string
    name: string
    slug: string
    createdAt: Date
    logo?: string | null | undefined
    metadata?: any
}

export default function OrganizationsTable({orgId}: { orgId?: string }) {
    const isOrgLoading = useOrgStore((state) => state.isLoading)
    const {isOnline} = useNetwork();
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    // const [loading, setLoading] = useState(false)
    // const router = useRouter();

    const userId = useAuthStore((state) => state.user?.id)

    const {data: role} = useQuery({
        queryKey: ["user_role", orgId, userId],
        queryFn: getActiveUserRole,
        staleTime: Infinity,
        enabled: !!userId && !!orgId,
    })

    const user_role = useMemo<Role>(() => isRole(role) ? role : "user", [role])

    const {data: organizations = [], isLoading: organizationsLoading} = useQuery({
        queryKey: ["organizations", orgId],
        queryFn: getUserOrganizations,
        staleTime: 5 * 60 * 1000,
        enabled: !!orgId,
    })
    const totalOrganizations = organizations.length

    // const handleRemoveMember = (id: string) => {
    //     setLoading(true);
    //     authClient.organization.removeMember({
    //         memberIdOrEmail: id
    //     }, {
    //         onError: (error) => {
    //             toast.error(error.error.message || "Failed to delete user");
    //         },
    //         onSuccess: () => {
    //             setLoading(false)
    //             toast.success("User deleted");
    //             router.refresh();
    //         }
    //     })
    // }

    const columns = useMemo<ColumnDef<Organization>[]>(() => {
        const baseColumns: ColumnDef<Organization>[] = [
            {
                accessorKey: "name",
                header: "Name",
                cell: ({row}) => {
                    const orgName = row.getValue("name") as string;
                    return (
                        <span className="font-medium truncate">{capitalizeFirstLetter(orgName)}</span>
                    )
                },
            },
            {
                accessorKey: "email",
                header: "Email",
                cell: ({row}) => (
                    <span className="font-medium">{row.getValue("email")}</span>
                )
            },
            {
                accessorKey: "region",
                header: "Region",
                cell: ({row}) => {
                    const region = row.getValue("region") as string;
                    return (
                        <span className="font-medium truncate">{capitalizeFirstLetter(region)}</span>
                    )
                }
            },
            // {
            //     id: "actions",
            //     cell: ({row}) => {
            //         const user = row.getValue("user") as {
            //             id: string;
            //         };
            //
            //         if (user.id !== selfId) {
            //             return (
            //                 <AlertDialog>
            //                     <TooltipProvider>
            //                         <div className="flex gap-1 justify-evenly">
            //                             <Tooltip>
            //                                 <TooltipTrigger asChild>
            //                                     <AlertDialogTrigger asChild>
            //                                         <Button
            //                                             variant="outline"
            //                                             className="hover:bg-destructive hover:text-white dark:hover:bg-destructive cursor-pointer"
            //                                             disabled={loading}
            //                                         >
            //                                             <Trash2 className="size-4"/>
            //                                         </Button>
            //                                     </AlertDialogTrigger>
            //                                 </TooltipTrigger>
            //                                 <TooltipContent>Remove</TooltipContent>
            //                             </Tooltip>
            //                         </div>
            //                     </TooltipProvider>
            //                     <AlertDialogContent>
            //                         <AlertDialogHeader>
            //                             <AlertDialogTitle>Remove Member</AlertDialogTitle>
            //                             <AlertDialogDescription>
            //                                 Are you sure you want to remove this user from your organization? This action
            //                                 cannot
            //                                 be undone.
            //                             </AlertDialogDescription>
            //                         </AlertDialogHeader>
            //                         <AlertDialogFooter>
            //                             <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
            //                             <AlertDialogAction
            //                                 onClick={() => handleRemoveMember(user.id)}
            //                                 className="bg-destructive text-white hover:bg-destructive/90 cursor-pointer"
            //                             >
            //                                 Remove
            //                             </AlertDialogAction>
            //                         </AlertDialogFooter>
            //                     </AlertDialogContent>
            //                 </AlertDialog>
            //             )
            //         }
            //     }
            // },
        ];

        if (user_role === "admin") {
            baseColumns.push({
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
            })
        }
        return baseColumns
    }, [user_role]);


    const tableData = useMemo(() => organizations ?? [], [organizations]);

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
                            <Building/> Organizations ({totalOrganizations})
                        </CardTitle>
                        <CardDescription className="text-sm">All your organization subscriptions</CardDescription>
                    </div>
                    {user_role === "admin" && (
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
                                            <span className="action-btn">Create Organization</span>
                                        </>
                                    )}
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
                                <DialogHeader>
                                    <DialogTitle className="text-2xl"></DialogTitle>
                                    <DialogDescription></DialogDescription>
                                </DialogHeader>
                                <NewOrganizationForm/>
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
                                {(organizationsLoading || isOrgLoading) ? (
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
