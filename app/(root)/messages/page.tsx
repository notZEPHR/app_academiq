"use client";

import {useState} from "react";
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {Badge} from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {Label} from "@/components/ui/label";
import {Textarea} from "@/components/ui/textarea";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Search, Send} from "lucide-react";
import {Message} from "@/types/utils";

const initialMessages: Message[] = [
    {
        id: 1,
        sender: "Dr. Sarah Williams",
        title: "Regarding John's Performance",
        preview: "Regarding John's performance...",
        body: "I wanted to discuss John's recent performance in class. He has shown significant improvement in mathematics, but I've noticed some challenges with his science assignments. I think it would be beneficial to schedule a meeting to discuss how we can support him better.",
        time: "2 hours ago",
        unread: true,
    },
    {
        id: 2,
        sender: "Parent - Jane Smith",
        title: "Thank You for the Update",
        preview: "Thank you for the update",
        body: "Thank you for the update regarding my daughter's progress. I appreciate the detailed feedback and will make sure to review the suggestions you provided. Please let me know if there's anything else I should be aware of.",
        time: "5 hours ago",
        unread: true,
    },
    {
        id: 3,
        sender: "Mr. Michael Brown",
        title: "Meeting Scheduled",
        preview: "Meeting scheduled for tomorrow",
        body: "I wanted to confirm that our meeting is scheduled for tomorrow at 3:00 PM in the main office. Please bring the quarterly reports we discussed. Looking forward to our conversation.",
        time: "1 day ago",
        unread: false,
    },
];

const recipients = [
    "Dr. Sarah Williams",
    "Parent - Jane Smith",
    "Mr. Michael Brown",
    "Ms. Emily Johnson",
    "Parent - Robert Davis",
    "Dr. James Wilson",
];

export default function MessagesPage() {
    const [messages, setMessages] = useState<Message[]>(initialMessages);
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [formData, setFormData] = useState({
        title: "",
        recipient: "",
        body: "",
    });

    const handleMessageClick = (message: Message) => {
        setSelectedMessage(message);
        // Mark message as read
        if (message.unread) {
            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === message.id ? {...msg, unread: false} : msg
                )
            );
        }
    };

    const handleSendMessage = () => {
        if (!formData.title || !formData.recipient || !formData.body) {
            return;
        }

        const newMessage: Message = {
            id: messages.length + 1,
            sender: formData.recipient,
            title: formData.title,
            preview: formData.body.substring(0, 30) + "...",
            body: formData.body,
            time: "Just now",
            unread: false,
        };

        setMessages((prev) => [newMessage, ...prev]);
        setFormData({title: "", recipient: "", body: ""});
        setIsDialogOpen(false);
        setSelectedMessage(newMessage);
    };

    const filteredMessages = messages.filter(
        (message) =>
            message.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
            message.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            message.preview.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                        Messages
                    </h1>
                    <p className="text-sm sm:text-base text-muted-foreground">
                        Communicate with teachers, students, and parents
                    </p>
                </div>
                <Button
                    onClick={() => setIsDialogOpen(true)}
                    className="w-full sm:w-auto"
                >
                    <Send className="mr-2 h-4 w-4"/>
                    New Message
                </Button>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                {/* Messages List */}
                <Card className="lg:col-span-1 order-2 lg:order-1">
                    <CardHeader className="pb-3">
                        <div className="relative">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
                            <Input
                                placeholder="Search messages..."
                                className="pl-8"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </CardHeader>
                    <CardContent className="p-3 sm:p-6">
                        <div className="space-y-2">
                            {filteredMessages.length === 0 ? (
                                <div className="text-center py-8 text-sm text-muted-foreground">
                                    No messages found
                                </div>
                            ) : (
                                filteredMessages.map((message) => (
                                    <div
                                        key={message.id}
                                        onClick={() => handleMessageClick(message)}
                                        className={`flex items-center gap-2 sm:gap-3 rounded-lg p-2 sm:p-3 cursor-pointer transition-colors hover:bg-accent ${
                                            message.unread
                                                ? "bg-accent"
                                                : selectedMessage?.id === message.id
                                                    ? "bg-muted"
                                                    : ""
                                        }`}
                                    >
                                        <Avatar className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                                            <AvatarImage></AvatarImage>
                                            <AvatarFallback className="text-xs sm:text-sm">
                                                {message.sender[0]}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="text-xs sm:text-sm font-medium truncate">
                                                    {message.sender}
                                                </p>
                                                {message.unread && (
                                                    <Badge className="h-2 w-2 p-0 rounded-full bg-primary shrink-0"/>
                                                )}
                                            </div>
                                            <p className="text-xs text-muted-foreground truncate mt-0.5">
                                                {message.preview}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {message.time}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Conversation View */}
                <Card className="lg:col-span-2 order-1 lg:order-2">
                    <CardHeader>
                        <CardTitle className="text-lg sm:text-xl">
                            {selectedMessage ? selectedMessage.title : "Conversation"}
                        </CardTitle>
                        <CardDescription className="text-xs sm:text-sm">
                            {selectedMessage
                                ? `From: ${selectedMessage.sender} • ${selectedMessage.time}`
                                : "Select a conversation to view messages"}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {selectedMessage ? (
                            <div className="space-y-4">
                                <div className="flex items-start gap-3 sm:gap-4">
                                    <Avatar className="h-10 w-10 sm:h-12 sm:w-12 shrink-0">
                                        <AvatarFallback>{selectedMessage.sender[0]}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 space-y-2">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <p className="text-sm sm:text-base font-semibold">
                                                {selectedMessage.sender}
                                            </p>
                                            <span className="text-xs text-muted-foreground">
                        {selectedMessage.time}
                      </span>
                                        </div>
                                        <div className="bg-muted rounded-lg p-3 sm:p-4">
                                            <p className="text-sm sm:text-base whitespace-pre-wrap leading-relaxed">
                                                {selectedMessage.body}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div
                                className="flex h-[300px] sm:h-[400px] items-center justify-center text-muted-foreground text-sm sm:text-base">
                                Select a conversation to start messaging
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* New Message Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>New Message</DialogTitle>
                        <DialogDescription>
                            Send a message to teachers, students, or parents
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Message Title</Label>
                            <Input
                                id="title"
                                placeholder="Enter message title"
                                value={formData.title}
                                onChange={(e) =>
                                    setFormData({...formData, title: e.target.value})
                                }
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="recipient">Recipient</Label>
                            <Select
                                value={formData.recipient}
                                onValueChange={(value) =>
                                    setFormData({...formData, recipient: value})
                                }
                            >
                                <SelectTrigger id="recipient">
                                    <SelectValue placeholder="Select recipient"/>
                                </SelectTrigger>
                                <SelectContent>
                                    {recipients.map((recipient) => (
                                        <SelectItem key={recipient} value={recipient}>
                                            {recipient}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="body">Message Body</Label>
                            <Textarea
                                id="body"
                                placeholder="Enter your message"
                                value={formData.body}
                                onChange={(e) =>
                                    setFormData({...formData, body: e.target.value})
                                }
                                className="min-h-[120px]"
                            />
                        </div>
                    </div>
                    <DialogFooter className="flex-col sm:flex-row gap-2">
                        <Button
                            variant="outline"
                            onClick={() => {
                                setIsDialogOpen(false);
                                setFormData({title: "", recipient: "", body: ""});
                            }}
                            className="w-full sm:w-auto"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSendMessage}
                            disabled={
                                !formData.title || !formData.recipient || !formData.body
                            }
                            className="w-full sm:w-auto"
                        >
                            <Send className="mr-2 h-4 w-4"/>
                            Send Message
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
