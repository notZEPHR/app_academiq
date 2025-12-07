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
import { Calendar, Plus } from "lucide-react";

const exams = [
  {
    id: 1,
    name: "Mathematics Midterm",
    date: "2024-02-15",
    class: "10A",
    status: "Upcoming",
  },
  {
    id: 2,
    name: "Science Final",
    date: "2024-02-20",
    class: "10B",
    status: "Upcoming",
  },
  {
    id: 3,
    name: "English Quiz",
    date: "2024-01-10",
    class: "9A",
    status: "Completed",
  },
];

export default function ExamsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Exams</h1>
          <p className="text-muted-foreground">
            Manage and schedule examinations
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Schedule Exam
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {exams.map((exam) => (
          <Card key={exam.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {exam.name}
                <Badge
                  variant={
                    exam.status === "Completed" ? "secondary" : "default"
                  }
                >
                  {exam.status}
                </Badge>
              </CardTitle>
              <CardDescription>{exam.class}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{exam.date}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
