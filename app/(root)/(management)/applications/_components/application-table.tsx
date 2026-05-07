"use client";

import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import React from "react";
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
import {calculateAge, capitalizeFirstLetter, cn, formatDate, formatUserNida, initials} from "@/lib/utils";
import {Application, ApplicationActionType, ApplicationStatus} from "@/types/utils";
import {applicationStatusConfig} from "@/constants/utils";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import CustomLoader from "@/components/custom-loader";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {toast} from "sonner";
import dynamic from "next/dynamic";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {TableSkeleton} from "@/components/global-skeletons";
import {getAllApplications} from "@/lib/actions/db-queries";
import {acceptApplication, rejectApplication} from "@/lib/actions/user-actions";
import {ExpandableScreen, ExpandableScreenContent, ExpandableScreenTrigger} from "@/components/ui/expandable-screen";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {useNetwork} from "@/components/providers/network-provider";
import {useAuthStore} from "@/lib/store/auth-store";
import {useOrganization} from "@/components/providers/organization-provider";

const ApplicationForm = dynamic(() => import("./application-form"), {ssr: false})

type ApplicationTable = Omit<Application, "photoKey">

function StatusBadge({status}: { status: ApplicationStatus }) {
    const config = applicationStatusConfig[status];
    return (
        <Badge variant="outline" className={cn("border-0", config.className)}>
            {config.label}
        </Badge>
    );
}

const convertPhoneNumber = (phoneNumber?: string | null) => {
    if (!phoneNumber) {
        throw new Error("Phone number is required");
    }

    if (phoneNumber.startsWith('255') && phoneNumber.length === 12) {
        return "0" + phoneNumber.slice(3);
    }

    throw new Error("Invalid phone number format");
}

export default function ApplicationTable() {
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [rowSelection, setRowSelection] = React.useState({});
    const [globalFilter, setGlobalFilter] = React.useState("");
    const [pendingAction, setPendingAction] = React.useState<{ id: string, type: ApplicationActionType } | null>(null);
    const [selectedApplication, setSelectedApplication] = React.useState<ApplicationTable | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
    const [editDialogOpen, setEditDialogOpen] = React.useState(false);
    const {isOnline} = useNetwork();
    const {activeOrganization} = useOrganization()
    const userName = useAuthStore((state) => state.user)?.name;

    const orgId = activeOrganization?.id;
    const queryClient = useQueryClient();
    const {data: applications, isLoading} = useQuery<ApplicationTable[]>({
        queryKey: ["applications", orgId],
        queryFn: getAllApplications,
        enabled: !!orgId,
        staleTime: 7 * 24 * 60 * 60 * 1000
    })

    const {mutate: accept} = useMutation({
        mutationFn: acceptApplication,
        mutationKey: ["accept-application"],
        onMutate: async (application: Application) => {
            await queryClient.cancelQueries({queryKey: ["applications", orgId]})
            const previous = queryClient.getQueryData<ApplicationTable[]>(["applications", orgId]);
            queryClient.setQueryData<ApplicationTable[]>(["applications", orgId], (old) => {
                if (!old) return old;
                return old?.map((app) => {
                    return app.id === application.id
                        ? {
                            ...app,
                            status: "accepted",
                            reviewedOn: new Date().toISOString().split("T")[0] ?? "-",
                            reviewedBy: userName ? userName : "System",
                        }
                        : app
                });
            });
            toast.success("application accepted")
            return {previous};
        },
        onSuccess: (data) => {
            if (data?.warning) {
                toast.warning(data.warning);
                console.warn("Failed invitations:", data.failedInvitations);
            }
        },
        onError: (error, _vars, context) => {
            console.error(error.message)
            if (context?.previous) {
                queryClient.setQueryData(["applications"], context.previous);
            }
            toast.error(error.message || "Failed to accept the application")
        },
        onSettled: () => {
            queryClient.invalidateQueries({queryKey: ["applications"]})
            setPendingAction(null);
        }
    })

    const {mutate: reject, isPending: rejecting} = useMutation({
        mutationFn: rejectApplication,
        mutationKey: ["reject-application"],
        onMutate: async (applicationId: string) => {
            await queryClient.cancelQueries({queryKey: ["applications", orgId]})
            const previous = queryClient.getQueryData<ApplicationTable[]>(["applications", orgId]);
            queryClient.setQueryData<ApplicationTable[]>(["applications", orgId], (old) => {
                if (!old) return old;
                return old?.map((app) => {
                    return app.id === applicationId
                        ? {
                            ...app,
                            status: "rejected",
                            reviewedOn: new Date().toISOString().split("T")[0] ?? "-",
                            reviewedBy: userName ? userName : "System",
                        }
                        : app
                })
            })
            setDeleteDialogOpen(false)
            toast.success("application rejected")
            return {previous};
        },
        onError: (error, _vars, context) => {
            console.error(error)
            if (context?.previous) {
                queryClient.setQueryData(["applications", orgId], context.previous);
            }
            toast.error(error.message || "Failed to reject the application")
        },
        onSettled: () => {
            queryClient.invalidateQueries({queryKey: ["applications", orgId]})
            setPendingAction(null);
        }
    })

    const isApplicationBusy = (applicationId: string, action: ApplicationActionType) => pendingAction?.id === applicationId && pendingAction?.type === action;

    const handleAction = (applicationId: string, actionType: ApplicationActionType) => {
        if (!applications) return;

        if (actionType === "edit") {
            const app = applications.find((a) => a.id === applicationId) || null;
            setSelectedApplication(app);
            setEditDialogOpen(true);
            return;
        }

        if (actionType === "view") {
            const app = applications.find((a) => a.id === applicationId) || null;
            setSelectedApplication(app);
            return;
        }

        if (actionType === "reject") {
            const app = applications.find((a) => a.id === applicationId) || null;
            setSelectedApplication(app)
            setDeleteDialogOpen(true)
        }

        if (actionType === "accept") {
            const application = applications.find((a) => a.id === applicationId);
            if (!application) {
                return toast.error("Failed to accept the application");
            }
            setPendingAction({id: applicationId, type: actionType});

            accept(application)
        }
    };

    const handleReject = () => {
        const id = selectedApplication?.id;
        if (!id) return;
        setPendingAction({id, type: "reject"});
        reject(id)
    }

    const columns: ColumnDef<ApplicationTable>[] = [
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
            accessorKey: "applicationNumber",
            header: "Application Number",
            cell: ({row}) => (
                <span className="font-medium truncate">{row.getValue("applicationNumber")}</span>
            ),
        },
        {
            accessorKey: "name",
            header: "Name",
            cell: ({row}) => {
                const name = row.getValue("name") as string
                return (
                    <span className="font-medium truncate">{capitalizeFirstLetter(name)}</span>
                )
            },
        },
        {
            accessorKey: "assignedClass",
            header: "Class",
            cell: ({row}) => {
                const assignedClass = row.getValue("assignedClass") as string
                return (
                    <span className="font-medium truncate">{capitalizeFirstLetter(assignedClass)}</span>
                )
            },
        },
        {
            accessorKey: "applicationDate",
            header: "Application Date",
            cell: ({row}) => {
                const applicationDate = row.getValue("applicationDate") as Date
                return (
                    <span className="font-medium truncate">{formatDate(applicationDate)}</span>
                )
            },
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({row}) => <StatusBadge status={row.getValue("status")}/>,
        },
        {
            accessorKey: "reviewedBy",
            header: "Reviewed By ",
            cell: ({row}) => {
                const reviewedBy = row.getValue("reviewedBy") as string
                if (!reviewedBy) return "-";

                return (
                    <span className="font-medium truncate">{capitalizeFirstLetter(reviewedBy)}</span>
                )
            },
        },
        {
            accessorKey: "reviewedOn",
            header: "Reviewed On ",
            cell: ({row}) => {
                const reviewedDate = row.getValue("reviewedOn") as Date
                return (
                    <span className="font-medium truncate">{formatDate(reviewedDate)}</span>
                )
            },
        },
        {
            id: "actions",
            cell: ({row}) => {
                const busy = isApplicationBusy(row.original.id, "accept") || isApplicationBusy(row.original.id, "reject");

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
                                                className="cursor-pointer h-8 w-8 text-emerald-700 hover:bg-emerald-500 hover:text-white"
                                                onClick={() => handleAction(row.original.id, "accept")}
                                                disabled={busy}
                                            >
                                                {isApplicationBusy(row.original.id, "accept") ? (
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
                                                {isApplicationBusy(row.original.id, "reject") ? (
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
                                    <ExpandableScreenTrigger>
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            className="cursor-pointer h-8 w-8"
                                            onClick={() => handleAction(row.original.id, "view")}
                                            disabled={busy}
                                        >
                                            <FileTextIcon className="size-4"/>
                                        </Button>
                                    </ExpandableScreenTrigger>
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
        data: applications ?? [],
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
            return (
                row.original.name.toLowerCase().includes(search) ||
                row.original.assignedClass.toLowerCase().includes(search) ||
                row.original.applicationDate.includes(search) ||
                row.original.status.includes(search) ||
                (row.original.reviewedBy ?? "").toLowerCase().includes(search) ||
                row.original.reviewedOn.includes(search)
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
        <ExpandableScreen
            layoutId="cta-card"
            triggerRadius="100px"
            contentRadius="24px"
        >
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Applications</h1>
                        <p className="text-muted-foreground">
                            Manage student applications
                        </p>
                    </div>
                    <Dialog open={editDialogOpen} onOpenChange={(open) => {
                        setEditDialogOpen(open)
                        if (!open) setSelectedApplication(null)
                    }}>
                        <DialogTrigger asChild>
                            <Button className="cursor-pointer" disabled={!isOnline}>
                                {!isOnline ? (
                                    <p className="text-xs text-yellow-600 font-medium">
                                        Network error
                                    </p>
                                ) : (
                                    <>
                                        <Plus className="h-4 w-4"/>
                                        <span className="action-btn">Create Application</span>
                                    </>
                                )}
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="rounded-lg max-w-3xl p-4">
                            <DialogHeader>
                                <DialogTitle></DialogTitle>
                                <DialogDescription></DialogDescription>
                            </DialogHeader>
                            <ApplicationForm/>
                        </DialogContent>
                    </Dialog>
                </div>

                {/*<Dialog open={editDialogOpen} onOpenChange={(open) => {*/}
                {/*    setEditDialogOpen(open)*/}
                {/*    if (!open) setSelectedApplication(null)*/}
                {/*}}>*/}
                {/*    <DialogContent className="rounded-lg max-w-3xl p-4">*/}
                {/*        <DialogHeader>*/}
                {/*            <DialogTitle></DialogTitle>*/}
                {/*            <DialogDescription></DialogDescription>*/}
                {/*        </DialogHeader>*/}
                {/*        <ApplicationForm type="edit" application={selectedApplication}/>*/}
                {/*    </DialogContent>*/}
                {/*</Dialog>*/}

                <ExpandableScreenContent className="bg-muted p-6 md:p-12 lg:p-16"
                                         closeButtonClassName="text-foreground hover:bg-accent cursor-pointer">
                    {selectedApplication && (
                        <div className="w-full space-y-10">
                            <div className="flex items-center gap-6">
                                <Avatar className="h-20 w-20 ring-2 ring-border">
                                    <AvatarImage src={selectedApplication.photo}
                                                 alt={selectedApplication.name ?? "initials"}/>
                                    <AvatarFallback
                                        className="text-3xl font-semibold">{initials(selectedApplication.name ?? "")}</AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col gap-2">
                                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-primary">
                                        {`${capitalizeFirstLetter(selectedApplication.name)}'s Application`}
                                    </h1>
                                    <p className="text-muted-foreground flex items-center gap-2">
                                        <FileTextIcon className="h-4 w-4"/>
                                        {`Reference Number: ${selectedApplication.applicationNumber}`}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <Card className="lg:col-span-2 shadow-sm border-accent/50">
                                    <CardHeader className="pb-3 border-b border-accent/20 bg-accent/5">
                                        <CardTitle className="text-lg font-semibold">Applicant Information</CardTitle>
                                    </CardHeader>
                                    <CardContent className="pt-6">
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-6 gap-x-4">
                                            <div>
                                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Full
                                                    Name</p>
                                                <p className="font-semibold text-foreground">{capitalizeFirstLetter(selectedApplication.name)}</p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Gender</p>
                                                <p className="font-semibold text-foreground">{capitalizeFirstLetter(selectedApplication.gender)}</p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Date
                                                    of Birth</p>
                                                <p className="font-semibold text-foreground">{formatDate(new Date(selectedApplication.dateOfBirth))}</p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Age</p>
                                                <p className="font-semibold text-foreground">{calculateAge(selectedApplication.dateOfBirth)} years</p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Address</p>
                                                <p className="font-semibold text-foreground">{capitalizeFirstLetter(selectedApplication.address)}</p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">City</p>
                                                <p className="font-semibold text-foreground">{capitalizeFirstLetter(selectedApplication.city)}</p>
                                            </div>

                                            <div>
                                                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Assigned
                                                    Class</p>
                                                <p className="font-semibold text-foreground">{capitalizeFirstLetter(selectedApplication.assignedClass)}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="shadow-sm border-accent/50 h-fit">
                                    <CardHeader className="pb-3 border-b border-accent/20 bg-accent/5">
                                        <CardTitle className="text-lg font-semibold">Status & Review</CardTitle>
                                    </CardHeader>
                                    <CardContent className="pt-6 space-y-6">
                                        <div>
                                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Application
                                                Status</p>
                                            <StatusBadge status={selectedApplication.status}/>
                                        </div>

                                        <div>
                                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Applied
                                                On</p>
                                            <p className="font-semibold text-foreground">{formatDate(new Date(selectedApplication.applicationDate))}</p>
                                        </div>

                                        <div className="pt-4 border-t border-accent/20">
                                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">Reviewed
                                                By</p>
                                            <p className="font-semibold text-foreground">{capitalizeFirstLetter(selectedApplication.reviewedBy) || "N/A"}</p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">
                                                {selectedApplication.status === "accepted" ? "Accepted on" : selectedApplication.status === "rejected" ? "Rejected on" : "Reviewed on"}
                                            </p>
                                            <p className="font-semibold text-foreground">{selectedApplication.reviewedOn ? formatDate(new Date(selectedApplication.reviewedOn)) : "-"}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-bold text-foreground">Guardians</h2>
                                    <Badge variant="secondary" className="font-medium">
                                        {selectedApplication.guardians.length} {selectedApplication.guardians.length === 1 ? 'Guardian' : 'Guardians'}
                                    </Badge>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-8">
                                    {selectedApplication.guardians.map((g) => (
                                        <Card key={g.id}
                                              className="group hover:border-primary/50 transition-colors shadow-sm overflow-hidden">
                                            <div
                                                className="h-1 bg-accent/20 group-hover:bg-primary/50 transition-colors"/>
                                            <CardHeader className="pb-3">
                                                <CardTitle className="flex items-center gap-3">
                                                    <Avatar className="h-10 w-10 border-2 border-accent">
                                                        <AvatarFallback
                                                            className="bg-primary/10 text-primary font-bold">
                                                            {initials(g.name)}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <div
                                                            className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                                                            {capitalizeFirstLetter(g.name)}
                                                        </div>
                                                        <div
                                                            className="text-xs font-medium text-muted-foreground uppercase tracking-tight">
                                                            {g.relationship}
                                                        </div>
                                                    </div>
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                                <div className="space-y-1">
                                                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Email
                                                        Address</p>
                                                    <p className="font-medium break-all">{g.email}</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Phone
                                                        Number</p>
                                                    <p className="font-medium">{convertPhoneNumber(g.phone)}</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">NIDA
                                                        Number</p>
                                                    <p className="font-medium">{formatUserNida(g.nida)}</p>
                                                </div>
                                                {g.address && (
                                                    <div className="space-y-1 sm:col-span-2">
                                                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Home
                                                            Address</p>
                                                        <p className="font-medium italic">{capitalizeFirstLetter(g.address)}</p>
                                                    </div>
                                                )}
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </ExpandableScreenContent>

                <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently reject the application.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel className="cursor-pointer"
                                               disabled={rejecting}>Cancel</AlertDialogCancel>
                            <Button
                                onClick={handleReject}
                                className="bg-destructive cursor-pointer text-white hover:bg-destructive/90"
                            >
                                Reject
                            </Button>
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
        </ExpandableScreen>
    );
}
