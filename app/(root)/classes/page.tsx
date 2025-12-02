"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Users, GraduationCap } from "lucide-react";

const classes = [
  { id: 1, name: "10A", students: 32, teacher: "Dr. Sarah Williams", subject: "Mathematics" },
  { id: 2, name: "10B", students: 28, teacher: "Mr. Michael Brown", subject: "Science" },
  { id: 3, name: "9A", students: 30, teacher: "Ms. Emily Davis", subject: "English" },
];

export default function ClassesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Classes</h1>
          <p className="text-muted-foreground">Manage all classes and grades</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Class
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {classes.map((classItem) => (
          <Card key={classItem.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {classItem.name}
                <Badge>{classItem.subject}</Badge>
              </CardTitle>
              <CardDescription>{classItem.teacher}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{classItem.students} Students</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

