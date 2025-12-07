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
import { Download, FileText } from "lucide-react";

const results = [
  {
    id: 1,
    student: "John Doe",
    exam: "Mathematics Midterm",
    score: 85,
    grade: "A",
    class: "10A",
  },
  {
    id: 2,
    student: "Jane Smith",
    exam: "Science Final",
    score: 92,
    grade: "A+",
    class: "10B",
  },
  {
    id: 3,
    student: "Bob Johnson",
    exam: "English Quiz",
    score: 78,
    grade: "B+",
    class: "9A",
  },
];

export default function ResultsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Results</h1>
          <p className="text-muted-foreground">
            View and manage examination results
          </p>
        </div>
        <Button>
          <Download className="mr-2 h-4 w-4" />
          Export Results
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Examination Results</CardTitle>
          <CardDescription>All student examination results</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Exam</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((result) => (
                <TableRow key={result.id}>
                  <TableCell className="font-medium">
                    {result.student}
                  </TableCell>
                  <TableCell>{result.exam}</TableCell>
                  <TableCell>{result.class}</TableCell>
                  <TableCell>{result.score}%</TableCell>
                  <TableCell>
                    <Badge variant="default">{result.grade}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon">
                      <FileText className="h-4 w-4" />
                    </Button>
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
