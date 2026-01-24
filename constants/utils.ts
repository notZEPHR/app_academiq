import {
    Announcement,
    ApplicationStatus,
    AttendanceStatus,
    ExamStatus,
    FeeStatus,
    Grades,
    Message,
    Priority,
    Status,
} from "@/types/utils";
import {BookOpen, DollarSign, GraduationCap, Layers, Users,} from "lucide-react";

export const socialIcons = [
    {name: "facebook", src: "/facebook", alt: "Facebook"},
    {name: "google", src: "/google", alt: "Google"},
    {name: "linkedin", src: "/linked-in", alt: "Linked-in"},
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
    inActive: {
        label: "In-Active",
        className: "bg-zinc-500/15 text-zinc-700 dark:bg-zinc-500/10 dark:text-zinc-400",
    }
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

export const adminStats = [
    {title: "Total Students", value: "1,234", icon: Users, change: "+12%"},
    {title: "Total Teachers", value: "89", icon: GraduationCap, change: "+5%"},
    {
        title: "Total Revenue",
        value: "104,443,000/=",
        icon: DollarSign,
        change: "+18%",
    },
    {title: "Active Classes", value: "5", icon: BookOpen, change: "+8%"},
];

export const teacherStats = [
    {title: "Total classes", value: "4", icon: GraduationCap, change: "+12%"},
    {title: "My Students", value: "85", icon: Users, change: "+5%"},
    {title: "Subjects", value: "1", icon: BookOpen, change: "+8%"},
    {title: "Pending Tasks", value: "3", icon: Layers, change: "+18%"},
];

export const parentStats = [
    {title: "My Children", value: "1", icon: Users, change: "+5%"},
    {title: "Outstanding Fess", value: "200,000/=", icon: DollarSign, change: "+12%"},
    {title: "Class", value: "7B", icon: GraduationCap, change: "+8%"},
    {title: "Recent Performance", value: "C", icon: BookOpen, change: "+18%"},
];

export const accountantStats = [
    {
        title: "Total Revenue",
        value: "$45,678",
        icon: DollarSign,
        change: "+18%",
    },
    {
        title: "Outstanding Fees",
        value: "9,522,000/=",
        icon: DollarSign,
        change: "+18%",
    },
    {title: "Total Expenses", value: "24,546,994/=", icon: DollarSign, change: "+8%"},
    {title: "Payments Received Today", value: "3,500,000/=", icon: DollarSign, change: "+18%"},
];

export const secretaryStats = [
    {title: "Total Students", value: "1,234", icon: Users, change: "+12%"},
    {title: "Total Teachers", value: "89", icon: GraduationCap, change: "+5%"},
    {title: "New Admissions", value: "5", icon: Users, change: "+8%"},
    {
        title: "Pending Applications",
        value: "10",
        icon: Layers,
        change: "+18%",
    },
];

export const enrollmentChartData = [
    {name: "Jan", students: 400},
    {name: "Feb", students: 300},
    {name: "Mar", students: 200},
    {name: "Apr", students: 278},
    {name: "May", students: 189},
    {name: "Jun", students: 239},
];

export const revenueChartData = [
    {name: "Jan", revenue: 12000000},
    {name: "Feb", revenue: 13500000},
    {name: "Mar", revenue: 12800000},
    {name: "Apr", revenue: 15000000},
    {name: "May", revenue: 16200000},
]

export const attendanceChartData = [
    {name: "Week 1", attendance: 92},
    {name: "Week 2", attendance: 89},
    {name: "Week 3", attendance: 94},
    {name: "Week 4", attendance: 90},
];

export const performanceChartData = [
    {name: "A", students: 8},
    {name: "B", students: 14},
    {name: "C", students: 6},
    {name: "D", students: 2},
];

export const childAttendanceChartData = [
    {name: "Jan", attendance: 95},
    {name: "Feb", attendance: 92},
    {name: "Mar", attendance: 96},
    {name: "Apr", attendance: 93},
];

export const childPerformanceChartData = [
    {name: "Math", score: 78},
    {name: "English", score: 85},
    {name: "Science", score: 81},
    {name: "History", score: 74},
];

export const revenueVsExpensesData = [
    {name: "Jan", revenue: 12000000, expenses: 8000000},
    {name: "Feb", revenue: 13500000, expenses: 9000000},
    {name: "Mar", revenue: 12800000, expenses: 8500000},
    {name: "Apr", revenue: 15000000, expenses: 9500000},
];

export const outstandingFeesData = [
    {name: "7A", amount: 2400000},
    {name: "7B", amount: 1800000},
    {name: "7C", amount: 3100000},
];

export const enrollmentFlowData = [
    {name: "Jan", students: 18},
    {name: "Feb", students: 22},
    {name: "Mar", students: 15},
    {name: "Apr", students: 27},
];

export const lineData = [
    {year: "2020", averageScore: 62, passRate: 68, enrollment: 120},
    {year: "2021", averageScore: 65, passRate: 72, enrollment: 100},
    {year: "2022", averageScore: 78, passRate: 70, enrollment: 108},
    {year: "2023", averageScore: 81, passRate: 73, enrollment: 97},
    {year: "2024", averageScore: 85, passRate: 76, enrollment: 90},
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

export const adminRecentActivities = [
    {title: "New student enrolled", description: "2 minutes ago"},
    {title: "User invitation sent", description: "15 minutes ago"},
    {title: "New announcement posted", description: "1 hour ago"},
];

export const adminUpcomingEvents = [
    {title: "Parent-Teacher Meeting", description: "Tomorrow, 2:00 PM"},
    {title: "Science Fair", description: "Friday, 10:00 AM"},
    {title: "Sports Day", description: "Next Monday"},
];

export const adminQuickActions = [
    {title: "Add New Student", link: "/admissions"},
    {title: "Create Announcement", link: "/announcements"},
    {title: "Schedule Exam", link: "/exams"},
];

export const teacherRecentActivities = [
    {title: "Today's Attendance submitted", description: "10 minutes ago"},
    {title: "Subject Results Submitted", description: "30 minutes ago"},
    {title: "New Assignment created", description: "1 hour ago"},
];

export const teacherUpcomingEvents = [
    {title: "Parent-Teacher Meeting", description: "Friday, 3:30 PM"},
    {title: "Staff Meeting", description: "Tomorrow, 9:00 AM"},
    {title: "Midterm Exams", description: "Next Wednesday, 08:00 AM"},
];

export const teacherQuickActions = [
    {title: "Create Assignment", link: "/assignments"},
    {title: "Update Attendance", link: "/attendance"},
    {title: "Upload Subject Results", link: "/results"},
];

export const parentRecentActivities = [
    {title: "Viewed child results", description: "5 minutes ago"},
    {title: "Viewed announcements", description: "20 minutes ago"},
    {title: "Viewed messages", description: "2 hours ago"},
];

export const parentUpcomingEvents = [
    {title: "Parent-Teacher Meeting", description: "Tomorrow, 2:00 PM"},
    {title: "Academic Visitation", description: "Saturday, 10:00 AM"},
    {title: "NECTA Exams", description: "Next Monday"},
];

export const parentQuickActions = [
    {title: "View Children", link: "/children"},
    {title: "Check Timetable", link: "/timetable"},
    {title: "View Announcements", link: "/announcements"},
    {title: "View Messages", link: "/messages"},
];

export const secretaryRecentActivities = [
    {title: "New student record added", description: "15 minutes ago"},
    {title: "Fee payment recorded", description: "30 minutes ago"},
    {title: "Schedule updated", description: "1 hour ago"},
];

export const secretaryUpcomingEvents = [
    {title: "Staff Meeting", description: "Tomorrow, 10:00 AM"},
    {title: "Enrollment Deadline", description: "Friday, 5:00 PM"},
    {title: "School Event Prep", description: "Next Monday"},
];

export const secretaryQuickActions = [
    {title: "Add Student Application", link: "/admissions"},
    {title: "Update Schedule", link: "/timetable"},
    {title: "Create Announcement", link: "/announcements"},
];

export const accountantRecentActivities = [
    {title: "Monthly Salaries disbursed", description: "10 minutes ago"},
    // { title: "Outstanding fees checked", description: "25 minutes ago" },
    // { title: "Invoice generated", description: "1 hour ago" },
];

export const accountantUpcomingEvents = [
    {title: "Financial Report Submission", description: "Tomorrow, 11:00 AM"},
    {title: "Budget Review Meeting", description: "Friday, 3:00 PM"},
    {title: "Audit Preparation", description: "Next Monday"},
];

export const accountantQuickActions = [
    {title: "Change settings", link: "/settings"},
    {title: "Check Announcements", link: "/announcements"},
    {title: "Update Financial Records", link: "/finance"},
];

export const departments = ["science", "business", "arts", "general"];

export const categories = ["all", "departments", "classes", "roles"];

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
        category: "user_roles",
        group: ["Parents", "Teachers"],
        date: "2024-02-15",
        priority: "high",
        unread: true,
    },
    {
        id: "2",
        name: "Science Fair Registration",
        category: "departments",
        group: ["Science"],
        date: "2024-02-20",
        priority: "medium",
        unread: false,
    },
    {
        id: "3",
        name: "Holiday Notice",
        category: "all",
        group: ["General", "Science", "Business", "Arts"],
        date: "2024-01-10",
        priority: "low",
        unread: false,
    },
    {
        id: "4",
        name: "NECTA Examinations",
        category: "all",
        group: ["General", "Science", "Business", "Arts"],
        date: "2024-01-10",
        priority: "high",
        unread: true,
    },
];

export const resourceTypes = ["PDF", "Image", "Other"];
