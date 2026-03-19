import {
    Announcement,
    ApplicationStatus,
    AttendanceStatus,
    ExamStatus,
    FeeStatus,
    Grades,
    Message,
    NoteType,
    Priority,
    Status,
} from "@/types/utils";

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
    inactive: {
        label: "Inactive",
        className: "bg-zinc-500/15 text-zinc-700 dark:bg-zinc-500/10 dark:text-zinc-400",
    }
};

export type TeacherStatus = Exclude<Status, "expelled">;

export const teacherStatusConfig: Record<
    TeacherStatus,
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
    inactive: {
        label: "Inactive",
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
            "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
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

export const noteTypeConfig: Record<
    NoteType,
    { label: string; className: string }
> = {
    positive: {
        label: "Positive",
        className:
            "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    neutral: {
        label: "Neutral",
        className:
            "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    },
    warning: {
        label: "Warning",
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
        label: "In Progress",
        className:
            "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    },
    completed: {
        label: "Completed",
        className:
            "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    postponed: {
        label: "Postponed",
        className:
            "bg-rose-500/15 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
    },
};

export const gradeStatusConfig: Record<
    Grades,
    { label: string; className: string }
> = {
    a: {
        label: "A",
        className:
            "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    b: {
        label: "B",
        className:
            "bg-blue-500/15 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    },
    c: {
        label: "C",
        className:
            "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    },
    d: {
        label: "D",
        className:
            "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    },
    f: {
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

export const adminQuickActions = [
    {title: "Add New Student", link: "/admissions"},
    {title: "Create Announcement", link: "/announcements"},
    {title: "Schedule Exam", link: "/exams"},
];

export const teacherQuickActions = [
    {title: "Create Assignment", link: "/assignments"},
    {title: "Update Attendance", link: "/attendance"},
    {title: "Upload Subject Results", link: "/results"},
];

export const parentQuickActions = [
    {title: "View Children", link: "/children"},
    {title: "Check Timetable", link: "/timetable"},
    {title: "View Announcements", link: "/announcements"},
    {title: "View Messages", link: "/messages"},
]

export const secretaryQuickActions = [
    {title: "Add Student Application", link: "/admissions"},
    {title: "Update Schedule", link: "/timetable"},
    {title: "Create Announcement", link: "/announcements"},
];

export const accountantQuickActions = [
    {title: "Change settings", link: "/settings"},
    {title: "Check Announcements", link: "/announcements"},
    {title: "Update Financial Records", link: "/finance"},
];

export const categories = ["all", "roles"];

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

export const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday"
]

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
        category: "all",
        group: [],
        date: "2024-02-20",
        priority: "medium",
        unread: false,
    },
    {
        id: "3",
        name: "Holiday Notice",
        category: "user_roles",
        group: ["Teachers", "Accountants", "Secretary", "Admins"],
        date: "2024-01-10",
        priority: "low",
        unread: false,
    },
    {
        id: "4",
        name: "NECTA Examinations",
        category: "all",
        group: [],
        date: "2024-01-10",
        priority: "high",
        unread: true,
    },
];

export const resourceTypes = ["PDF", "Image", "Other"];
