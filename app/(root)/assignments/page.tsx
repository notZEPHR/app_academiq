"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, FileText, Calendar } from "lucide-react";

const assignments = [
  {
    id: 1,
    title: "Math Homework Chapter 5",
    dueDate: "2024-02-20",
    class: "10A",
    status: "Active",
    submissions: 28,
  },
  {
    id: 2,
    title: "Science Project",
    dueDate: "2024-02-25",
    class: "10B",
    status: "Active",
    submissions: 15,
  },
  {
    id: 3,
    title: "English Essay",
    dueDate: "2024-01-30",
    class: "9A",
    status: "Completed",
    submissions: 30,
  },
];

export default function AssignmentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Assignments</h1>
          <p className="text-muted-foreground">
            Create and manage student assignments
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Assignment
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {assignments.map((assignment) => (
          <Card key={assignment.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {assignment.title}
                <Badge
                  variant={
                    assignment.status === "Completed" ? "secondary" : "default"
                  }
                >
                  {assignment.status}
                </Badge>
              </CardTitle>
              <CardDescription>{assignment.class}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Due: {assignment.dueDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {assignment.submissions} Submissions
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
