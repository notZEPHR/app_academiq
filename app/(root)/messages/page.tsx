"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, Send } from "lucide-react";

const messages = [
  {
    id: 1,
    sender: "Dr. Sarah Williams",
    preview: "Regarding John's performance...",
    time: "2 hours ago",
    unread: true,
  },
  {
    id: 2,
    sender: "Parent - Jane Smith",
    preview: "Thank you for the update",
    time: "5 hours ago",
    unread: true,
  },
  {
    id: 3,
    sender: "Mr. Michael Brown",
    preview: "Meeting scheduled for tomorrow",
    time: "1 day ago",
    unread: false,
  },
];

export default function MessagesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
          <p className="text-muted-foreground">
            Communicate with teachers, students, and parents
          </p>
        </div>
        <Button>
          <Send className="mr-2 h-4 w-4" />
          New Message
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search messages..." className="pl-8" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-center gap-3 rounded-lg p-3 cursor-pointer hover:bg-accent ${
                    message.unread ? "bg-accent" : ""
                  }`}
                >
                  <Avatar>
                    <AvatarFallback>{message.sender[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium truncate">
                        {message.sender}
                      </p>
                      {message.unread && <Badge className="h-2 w-2 p-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {message.preview}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {message.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Conversation</CardTitle>
            <CardDescription>
              Select a conversation to view messages
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex h-[400px] items-center justify-center text-muted-foreground">
              Select a conversation to start messaging
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
