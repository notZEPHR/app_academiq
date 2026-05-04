"use client";

import {Card, CardDescription, CardTitle} from "@/components/ui/card";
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
import {ChevronLeft, ChevronRight, Trash2, Users2} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import {authClient} from "@/lib/auth/auth-client";
import {useRouter} from "next/navigation";
import {toast} from "sonner";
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
import CustomLoader from "@/components/custom-loader";
import {capitalizeFirstLetter} from "@/lib/utils";
import {useOrgStore} from "@/lib/store/organization-store";
import {TableSkeleton} from "@/components/global-skeletons";

interface Member {
    id: string
    organizationId: string
    role: "member" | "admin" | "owner"
    createdAt: Date
    userId: string
    user: {
        id: string
        email: string
        name: string
        image?: string | undefined
    }
}

// type MemberTable = {
//     members?: object[],
// }

interface MemberData {
    data?: Member[]
    total?: number,
    selfId?: string,
}


export default function MembersTable({data, total, selfId}: MemberData) {
    const isOrgLoading = useOrgStore((state) => state.isLoading)
    const [sorting, setSorting] = useState<SortingState>([]);
    const [rowSelection, setRowSelection] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [loading, setLoading] = useState(false)
    const router = useRouter();


    const handleRemoveMember = (id: string) => {
        setLoading(true);
        authClient.organization.removeMember({
            memberIdOrEmail: id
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

    const columns: ColumnDef<Member>[] = [
        {
            accessorKey: "user",
            header: "Name",
            cell: ({row}) => {
                const user = row.getValue("user") as {
                    name: string;
                };
                return (
                    <span className="font-medium">
                        {capitalizeFirstLetter(user.name)}
                    </span>
                )
            },
        },
        {
            accessorKey: "email",
            header: "Email",
            cell: ({row}) => {
                const user = row.getValue("user") as {
                    email: string;
                };
                return (
                    <span className="font-medium">
                        {user.email}
                    </span>
                )
            }
        },
        {
            accessorKey: "role",
            header: "Role",
            cell: ({row}) => {
                const role = row.getValue("role") as string;

                return (
                    <Badge
                        variant={role === "owner"
                            ? "default"
                            : role === "admin"
                                ? "secondary"
                                : "outline"
                        }
                        className="w-fit"
                    >
                        {role}
                    </Badge>
                )
            },
        },
        {
            accessorKey: "createdAt",
            header: "Joined",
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
                const user = row.getValue("user") as {
                    id: string;
                };

                if (user.id !== selfId) {
                    return (
                        <AlertDialog>
                            <TooltipProvider>
                                <div className="flex gap-1 justify-evenly">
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
                                        <TooltipContent>Remove</TooltipContent>
                                    </Tooltip>
                                </div>
                            </TooltipProvider>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Remove Member</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Are you sure you want to remove this user from your organization? This action
                                        cannot
                                        be undone.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel className="cursor-pointer"
                                                       disabled={loading}>Cancel</AlertDialogCancel>
                                    <Button
                                        onClick={() => handleRemoveMember(user.id)}
                                        className="bg-destructive text-white hover:bg-destructive/90 cursor-pointer"
                                    >
                                        {loading
                                            ? (
                                                <>
                                                    <CustomLoader className="h-4 w-4"/>
                                                    &nbsp;Removing...
                                                </>
                                            ) : "Remove"
                                        }
                                    </Button>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )
                }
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
                <div className="space-y-2 p-4">
                    <CardTitle className="inline-flex gap-2 items-center font-semibold text-2xl">
                        <Users2/> Members ({total})
                    </CardTitle>
                    <CardDescription className="text-sm">Manage all members in your organization</CardDescription>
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
                                {isOrgLoading ? (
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
