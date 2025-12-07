"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Eye, CheckCircle2, XCircle } from "lucide-react";

const applications = [
  {
    id: 1,
    name: "Alice Johnson",
    email: "alice@example.com",
    class: "10A",
    status: "Pending",
    date: "2024-02-10",
  },
  {
    id: 2,
    name: "Charlie Brown",
    email: "charlie@example.com",
    class: "9B",
    status: "Approved",
    date: "2024-02-08",
  },
  {
    id: 3,
    name: "Diana Prince",
    email: "diana@example.com",
    class: "11A",
    status: "Rejected",
    date: "2024-02-05",
  },
];

export default function AdmissionsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admissions</h1>
          <p className="text-muted-foreground">
            Manage student admission applications
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Application
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Admission Applications</CardTitle>
          <CardDescription>
            Review and process admission applications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Application Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {applications.map((app) => (
                <TableRow key={app.id}>
                  <TableCell className="font-medium">{app.name}</TableCell>
                  <TableCell>{app.email}</TableCell>
                  <TableCell>{app.class}</TableCell>
                  <TableCell>{app.date}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        app.status === "Approved"
                          ? "default"
                          : app.status === "Pending"
                          ? "secondary"
                          : "destructive"
                      }
                    >
                      {app.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon">
                        <Eye className="h-4 w-4" />
                      </Button>
                      {app.status === "Pending" && (
                        <>
                          <Button variant="ghost" size="icon">
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <XCircle className="h-4 w-4 text-red-600" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
