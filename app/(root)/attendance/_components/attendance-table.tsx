"use client";

import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import React, { useState } from "react";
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
import { Calendar, ChevronLeft, ChevronRight, NotebookPen } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Attendance, AttendanceStatus } from "@/types/utils";
import { attendanceStatusConfig } from "@/constants/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type AttendanceTable = Omit<Attendance, "class">;

function StatusBadge({ status }: { status: AttendanceStatus }) {
  const config = attendanceStatusConfig[status];
  return (
    <Badge variant="outline" className={cn("border-0", config.className)}>
      {config.label}
    </Badge>
  );
}

const columns: ColumnDef<AttendanceTable>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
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
    accessorKey: "studentName",
    header: "Student Name",
    cell: ({ row }) => (
      <span className="font-medium">{row.getValue("studentName")}</span>
    ),
  },
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => (
      <span className="font-medium">{row.getValue("date")}</span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.getValue("status")} />,
  },
];

const data: AttendanceTable[] = [
  {
    id: "1",
    studentName: "Somoye Ligombela",
    date: "12/20/2025",
    status: "present",
  },

  {
    id: "2",
    studentName: "Nishai Kitwango",
    date: "12/20/2025",
    status: "present",
  },

  {
    id: "3",
    studentName: "Asha Bundala",
    date: "12/20/2025",
    status: "present",
  },

  {
    id: "4",
    studentName: "George Kazungu",
    date: "12/20/2025",
    status: "absent",
  },

  {
    id: "5",
    studentName: "Folimbopele Shaiza",
    date: "12/20/2025",
    status: "present",
  },

  {
    id: "6",
    studentName: "Kabuku Mitungi",
    date: "12/20/2025",
    status: "absent",
  },

  {
    id: "7",
    studentName: "Chanika Chanua",
    date: "12/20/2025",
    status: "present",
  },

  {
    id: "8",
    studentName: "Zombi Hajui",
    date: "12/20/2025",
    status: "absent",
  },
];

export default function AttendanceTable() {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [attendanceMap, setAttendanceMap] = useState<
    Record<string, AttendanceStatus>
  >({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [noteState, setNoteState] = useState<{
    student: string | null;
    note: string;
  }>({
    student: null,
    note: "",
  });

  const classes = ["7A", "7B", "7C"];
  const classStudents: Record<string, string[]> = {
    "7A": ["Somoye Ligombela", "Nishai Kitwango", "Asha Bundala"],
    "7B": ["George Kazungu", "Folimbopele Shaiza", "Kabuku Mitungi"],
    "7C": ["Chanika Chanua", "Zombi Hajui"],
  };

  const handleSelectClass = (value: string) => {
    setSelectedClass(value);
    const students = classStudents[value] ?? [];
    const preset: Record<string, AttendanceStatus> = {};
    students.forEach((s) => {
      preset[s] = attendanceMap[s] ?? "present";
    });
    setAttendanceMap((prev) => ({ ...prev, ...preset }));
  };

  const handleMarkAll = (status: AttendanceStatus) => {
    if (!selectedClass) return;
    const students = classStudents[selectedClass] ?? [];
    const updated: Record<string, AttendanceStatus> = { ...attendanceMap };
    students.forEach((s) => {
      updated[s] = status;
    });
    setAttendanceMap(updated);
  };

  const handleAttendanceChange = (
    student: string,
    status: AttendanceStatus
  ) => {
    setAttendanceMap((prev) => ({ ...prev, [student]: status }));
  };

  const closeNote = () => setNoteState({ student: null, note: "" });

  const handleSaveNote = () => {
    if (!noteState.student) return;
    setNotes((prev) => ({ ...prev, [noteState.student!]: noteState.note }));
    closeNote();
  };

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
      pagination: { pageSize: 5 },
    },
  });

  const pageCount = table.getPageCount();
  const currentPage = table.getState().pagination.pageIndex + 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
          <p className="text-muted-foreground">
            Track and manage student attendance
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="cursor-pointer">
              <Calendar className="mr-2 h-4 w-4" />
              Mark Attendance
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-lg p-6 max-w-3xl space-y-4">
            <DialogHeader className="space-y-1">
              <DialogTitle>Mark Attendance</DialogTitle>
              <DialogDescription>
                Choose a class, optionally set a default status, then mark each
                student.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Class</Label>
                <Select value={selectedClass} onValueChange={handleSelectClass}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((cls) => (
                      <SelectItem key={cls} value={cls}>
                        {cls}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Mark all</Label>
                <Select
                  onValueChange={(v) => handleMarkAll(v as AttendanceStatus)}
                  disabled={!selectedClass}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Set all students to..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="present">Present</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {selectedClass && (
              <div className="space-y-3">
                <div className="text-sm font-medium">
                  Students in {selectedClass}
                </div>
                <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                  {(classStudents[selectedClass] ?? []).map((student) => {
                    const status = attendanceMap[student] ?? "present";
                    return (
                      <div
                        key={student}
                        className="flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <Dialog
                            open={noteState.student === student}
                            onOpenChange={(open) => {
                              if (open) {
                                setNoteState({
                                  student,
                                  note: notes[student] ?? "",
                                });
                              } else {
                                closeNote();
                              }
                            }}
                          >
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className={cn(
                                  "shrink-0",
                                  notes[student]?.trim()
                                    ? "text-green-600 hover:text-green-700"
                                    : ""
                                )}
                              >
                                <NotebookPen className="h-4 w-4" />
                                <span className="sr-only">Add note</span>
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-lg p-6 max-w-md space-y-4">
                              <DialogHeader>
                                <DialogTitle>
                                  Add note for {student}
                                </DialogTitle>
                                <DialogDescription>
                                  Optional note about this student&apos;s
                                  attendance.
                                </DialogDescription>
                              </DialogHeader>
                              <Textarea
                                value={noteState.note}
                                onChange={(e) =>
                                  setNoteState({
                                    student,
                                    note: e.target.value,
                                  })
                                }
                                placeholder="Enter note..."
                                className="min-h-[120px]"
                              />
                              <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={closeNote}>
                                  Cancel
                                </Button>
                                <Button onClick={handleSaveNote}>
                                  Save Note
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                          <span className="font-medium leading-tight">
                            {student}
                          </span>
                        </div>

                        <RadioGroup
                          value={status}
                          onValueChange={(v) =>
                            handleAttendanceChange(
                              student,
                              v as AttendanceStatus
                            )
                          }
                          className="flex flex-wrap items-center gap-4 sm:justify-end"
                        >
                          <div className="flex items-center gap-2">
                            <RadioGroupItem
                              value="present"
                              id={`${student}-present`}
                            />
                            <Label
                              htmlFor={`${student}-present`}
                              className="cursor-pointer"
                            >
                              Present
                            </Label>
                          </div>
                          <div className="flex items-center gap-2">
                            <RadioGroupItem
                              value="absent"
                              id={`${student}-absent`}
                            />
                            <Label
                              htmlFor={`${student}-absent`}
                              className="cursor-pointer"
                            >
                              Absent
                            </Label>
                          </div>
                        </RadioGroup>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <Button disabled={!selectedClass}>Save Attendance</Button>
            </div>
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
                  <SelectValue />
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
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger className="h-8 w-fit px-4 space-x-2">
                <SelectValue placeholder="Select Class" />
              </SelectTrigger>
              <SelectContent>
                {classes.map((cls) => (
                  <SelectItem key={cls} value={cls}>
                    {cls}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                <ChevronLeft className="h-4 w-4" />
                <span className="sr-only">Previous page</span>
              </Button>
              {Array.from({ length: pageCount }, (_, i) => i + 1).map(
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
                <ChevronRight className="h-4 w-4" />
                <span className="sr-only">Next page</span>
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
