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

const announcements = [
  {
    id: 1,
    title: "Parent-Teacher Meeting",
    date: "2024-02-15",
    priority: "High",
    status: "Active",
  },
  {
    id: 2,
    title: "Science Fair Registration",
    date: "2024-02-20",
    priority: "Medium",
    status: "Active",
  },
  {
    id: 3,
    title: "Holiday Notice",
    date: "2024-01-10",
    priority: "Low",
    status: "Archived",
  },
];

export default function AnnouncementsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Announcements</h1>
          <p className="text-muted-foreground">
            Create and manage school announcements
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Announcement
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {announcements.map((announcement) => (
          <Card key={announcement.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {announcement.title}
                <Badge
                  variant={
                    announcement.priority === "High"
                      ? "destructive"
                      : announcement.priority === "Medium"
                      ? "default"
                      : "secondary"
                  }
                >
                  {announcement.priority}
                </Badge>
              </CardTitle>
              <CardDescription>
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {announcement.date}
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="outline">{announcement.status}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
