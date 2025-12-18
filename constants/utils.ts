import {
    Announcement,
    ApplicationStatus,
    AttendanceStatus,
    ExamStatus,
    FeeStatus,
    Grades,
    Message,
    Priority,
    Status
} from "@/types/utils";
import {BookOpen, DollarSign, GraduationCap, Users} from "lucide-react";

export const socialIcons = [
    {name: "facebook", src: "/facebook", alt: "Facebook"},
    {name: "google", src: "/google", alt: "Google"},
    {name: "linked-in", src: "/linked-in", alt: "Linked-in"},
];

export const statusConfig: Record<
    Status,
    { label: string; className: string }
> = {
    active: {
        label: "Active",
        className:
            "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    suspended: {
        label: "Suspended",
        className:
            "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    },
    expelled: {
        label: "Expelled",
        className:
            "bg-rose-500/15 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
    },
};

export const applicationStatusConfig: Record<
    ApplicationStatus,
    { label: string; className: string }
> = {
    accepted: {
        label: "Accepted",
        className:
            "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    pending: {
        label: "Pending",
        className:
            "bg-blue-500/15 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    },
    rejected: {
        label: "Rejected",
        className:
            "bg-rose-500/15 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
    },
};

export const attendanceStatusConfig: Record<
    AttendanceStatus,
    { label: string; className: string }
> = {
    present: {
        label: "Present",
        className:
            "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    absent: {
        label: "Absent",
        className:
            "bg-rose-500/15 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
    },
};

export const examStatusConfig: Record<
    ExamStatus,
    { label: string; className: string }
> = {
    upcoming: {
        label: "Upcoming",
        className:
            "bg-blue-500/15 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    },
    inProgress: {
        label: "InProgress",
        className:
            "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    },
    completed: {
        label: "Completed",
        className:
            "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
};

export const gradeStatusConfig: Record<
    Grades,
    { label: string; className: string }
> = {
    A: {
        label: "A",
        className:
            "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    B: {
        label: "B",
        className:
            "bg-blue-500/15 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    },
    C: {
        label: "C",
        className:
            "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    },
    D: {
        label: "D",
        className:
            "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    },
    F: {
        label: "F",
        className:
            "bg-rose-500/15 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
    },
};

export const priorityStatusConfig: Record<
    Priority,
    { label: string; className: string }
> = {
    high: {
        label: "High",
        className:
            "bg-rose-500/15 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
    },
    medium: {
        label: "Medium",
        className:
            "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    },
    low: {
        label: "Low",
        className:
            "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
};

export const feeStatusConfig: Record<
    FeeStatus,
    { label: string; className: string }
> = {
    paid: {
        label: "Paid",
        className:
            "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    unpaid: {
        label: "Unpaid",
        className:
            "bg-rose-500/15 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
    },
    partial: {
        label: "Partial",
        className:
            "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    },
};

export const stats = [
    {title: "Total Students", value: "1,234", icon: Users, change: "+12%"},
    {title: "Total Teachers", value: "89", icon: GraduationCap, change: "+5%"},
    {
        title: "Total Revenue",
        value: "$45,678",
        icon: DollarSign,
        change: "+18%",
    },
    {title: "Active Classes", value: "5", icon: BookOpen, change: "+8%"},
];

export const chartData = [
    {name: "Jan", students: 400, revenue: 2400},
    {name: "Feb", students: 300, revenue: 1398},
    {name: "Mar", students: 200, revenue: 9800},
    {name: "Apr", students: 278, revenue: 3908},
    {name: "May", students: 189, revenue: 4800},
    {name: "Jun", students: 239, revenue: 3800},
];

export const barData = [
    {name: "Jan", students: 400, teachers: 50},
    {name: "Feb", students: 300, teachers: 45},
    {name: "Mar", students: 500, teachers: 60},
    {name: "Apr", students: 450, teachers: 55},
    {name: "May", students: 600, teachers: 70},
    {name: "Jun", students: 550, teachers: 65},
];

export const pieData = [
    {name: "Active", value: 1200, color: "#6C5CE7"},
    {name: "Inactive", value: 34, color: "#A1C9F2"},
];

export const stackedBarData = [
    {year: "2020", A: 44, B: 80, C: 2, D: 10, F: 52},
    {year: "2021", A: 70, B: 50, C: 31, D: 8, F: 34},
    {year: "2022", A: 97, B: 78, C: 30, D: 10, F: 22},
    {year: "2023", A: 102, B: 90, C: 18, D: 10, F: 10},
    {year: "2024", A: 150, B: 88, C: 40, D: 8, F: 2},
];

export const recentActivities = [
    {title: "New student enrolled", description: "2 minutes ago"},
    {title: "Assignment submitted", description: "15 minutes ago"},
    {title: "New announcement posted", description: "1 hour ago"},
]

export const upcomingEvents = [
    {title: "Parent-Teacher Meeting", description: "Tomorrow, 2:00 PM"},
    {title: "Science Fair", description: "Friday, 10:00 AM"},
    {title: "Sports Day", description: "Next Monday"},
]

export const quickActions = [
    {title: "Add New Student", link: "/students"},
    {title: "Create Announcement", link: "/announcements"},
    {title: "Schedule Exam", link: "/exams"},
    // {title: "Generate Report", link: "/reports"},
]

export const departments = ["science", "business", "arts", "general"];

export const categories = ["all", "departments", "classes", "roles"]

export const departmentSubjects = [
    {department: "science", subjects: ["Physics", "Chemistry", "Biology"]},
    {department: "business", subjects: ["Accounting", "Economics", "Finance"]},
    {department: "arts", subjects: ["Literature", "Kiswahili", "History"]},
    {department: "general", subjects: ["Geography", "Mathematics", "Civics"]},
];

export const classTeacher = [
    {class: "7A", teacher: "Mrs.Sarah Johnson"},
    {class: "6C", teacher: "Mr.Benedict Sanga"},
    {class: "5B", teacher: "Mr.Aloyce Luchiga"},
    {class: "7C", teacher: "Mrs.Jane Doe"},
    {class: "5A", teacher: "Mr.Kajuna Mbosso"},
    {class: "7D", teacher: "Mrs.Catherine Mbugani"},
];

export const initialMessages: Message[] = [
    {
        id: 1,
        receiver: ["Sarah Williams"],
        title: "Regarding John's Performance",
        preview: "Regarding John's performance...",
        body: "I wanted to discuss John's recent performance in class. He has shown significant improvement in mathematics, but I've noticed some challenges with his science assignments. I think it would be beneficial to schedule a meeting to discuss how we can support him better.",
        time: "2 hours ago",
        unread: true,
    },
    {
        id: 2,
        receiver: ["Jane Smith"],
        title: "Thank You for the Update",
        preview: "Thank you for the update",
        body: "Thank you for the update regarding my daughter's progress. I appreciate the detailed feedback and will make sure to review the suggestions you provided. Please let me know if there's anything else I should be aware of.",
        time: "5 hours ago",
        unread: true,
    },
    {
        id: 3,
        receiver: ["Michael Brown"],
        title: "Meeting Scheduled",
        preview: "Meeting scheduled for tomorrow",
        body: "I wanted to confirm that our meeting is scheduled for tomorrow at 3:00 PM in the main office. Please bring the quarterly reports we discussed. Looking forward to our conversation.",
        time: "1 day ago",
        unread: false,
    },
];

export const mockAnnouncements: Announcement[] = [
    {
        id: "1",
        name: "Parent-Teacher Meeting",
        category: "roles",
        group: ["Parents", "Teachers"],
        date: "2024-02-15",
        priority: "high",
        unread: true
    },
    {
        id: "2",
        name: "Science Fair Registration",
        category: "departments",
        group: ["Science"],
        date: "2024-02-20",
        priority: "medium",
        unread: false
    },
    {
        id: "3",
        name: "Holiday Notice",
        category: "all",
        group: ["General", "Science", "Business", "Arts"],
        date: "2024-01-10",
        priority: "low",
        unread: false
    },
    {
        id: "4",
        name: "NECTA Examinations",
        category: "all",
        group: ["General", "Science", "Business", "Arts"],
        date: "2024-01-10",
        priority: "high",
        unread: true
    },
]

export const resourceTypes = ["PDF", "Image", "Other"]