"use client";
import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Edit3, IdCard, Mail, Phone, User2, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import { statusConfig } from "@/constants/utils";
import type { StudentProfile } from "./mock-data";

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return parts.slice(0, 2).map(p => p[0]?.toUpperCase() ?? "").join("");
}

export function StudentHeader({ student, onEdit }: { student: StudentProfile; onEdit?: () => void }) {
  const status = statusConfig[student.status];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="p-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 ring-2 ring-border">
              <AvatarImage src={student.image} alt={student.name} />
              <AvatarFallback>{initials(student.name)}</AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-semibold leading-tight">{student.name}</h1>
                <Badge variant="outline" className={cn("border-0", status.className)}>{status.label}</Badge>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1"><IdCard className="h-4 w-4"/> {student.admissionNumber}</span>
                <Separator orientation="vertical" className="h-4"/>
                <span className="inline-flex items-center gap-1"><User2 className="h-4 w-4"/> {student.class}</span>
                <Separator orientation="vertical" className="h-4"/>
                <span className="inline-flex items-center gap-1"><CalendarDays className="h-4 w-4"/> Enrolled {new Date(student.enrollmentDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2" asChild>
              <a href="#mailto" aria-label="Email student"><Mail className="h-4 w-4"/> Email</a>
            </Button>
            <Button className="gap-2" onClick={onEdit} aria-label="Edit student">
              <Edit3 className="h-4 w-4"/> Edit Student
            </Button>
          </div>
        </div>
        <Separator/>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="space-y-1">
            <div className="text-muted-foreground">User ID</div>
            <div className="font-medium">{student.userId}</div>
          </div>
          <div className="space-y-1">
            <div className="text-muted-foreground">Email</div>
            <div className="font-medium inline-flex items-center gap-2"><Mail className="h-4 w-4"/> {student.email}</div>
          </div>
          <div className="space-y-1">
            <div className="text-muted-foreground">Phone</div>
            <div className="font-medium inline-flex items-center gap-2"><Phone className="h-4 w-4"/> {student.phone}</div>
          </div>
          <div className="space-y-1">
            <div className="text-muted-foreground">Gender / DOB</div>
            <div className="font-medium">{student.gender} • {new Date(student.dob).toLocaleDateString()}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
