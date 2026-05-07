import {
    ApplicationStatus,
    AssignmentStatus,
    AttendanceStatus,
    ExamStatus,
    FeeStatus,
    Grades,
    NoteType,
    Priority,
    ResourceType,
    Status,
} from "@/types/utils";
import {Tour} from "nextstepjs";
import {InvitationStatus} from "better-auth/client";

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

export const invitationStatusConfig: Record<
    InvitationStatus,
    { label: string; className: string }
> = {
    pending: {
        label: "Pending",
        className:
            "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    },
    accepted: {
        label: "Accepted",
        className:
            "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    rejected: {
        label: "Rejected",
        className:
            "bg-rose-500/15 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
    },
    canceled: {
        label: "Canceled",
        className:
            "bg-zinc-500/15 text-zinc-700 dark:bg-zinc-500/10 dark:text-zinc-400",
    },
};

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

export const assignmentStatusConfig: Record<
    AssignmentStatus,
    { label: string; className: string }
> = {
    active: {
        label: "Active",
        className:
            "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    closed: {
        label: "Closed",
        className:
            "bg-rose-500/15 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
    },
    archived: {
        label: "Archived",
        className:
            "bg-zinc-500/15 text-zinc-700 dark:bg-zinc-500/10 dark:text-zinc-400",
    }
};

export const gradeStatusConfig: Record<string, { label: string; className: string }> = {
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

export const getGradeBadgeConfig = (grade: Grades | null | undefined) => {
    const key = String(grade ?? "").trim().toLowerCase();
    return (
        gradeStatusConfig[key] ?? {
            label: String(grade ?? "-").toUpperCase(),
            className:
                "bg-zinc-500/15 text-zinc-700 dark:bg-zinc-500/10 dark:text-zinc-400",
        }
    );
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

export const resourceTypeConfig: Record<
    ResourceType,
    { label: string; className: string }
> = {
    pdf: {
        label: "Pdf",
        className:
            "bg-rose-500/15 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
    },
    image: {
        label: "Image",
        className:
            "bg-amber-500/15 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    },
    docs: {
        label: "Word",
        className:
            "bg-blue-500/15 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    },
    excel: {
        label: "Excel",
        className:
            "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
};

export const adminQuickActions = [
    {title: "Add New Student", link: "/applications"},
    {title: "Create Announcement", link: "/announcements"},
    {title: "Schedule Exam", link: "/exams"},
    {title: "Send Message", link: "/messages"},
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
    {title: "Add Student Application", link: "/applications"},
    {title: "Update Schedule", link: "/timetable"},
    {title: "Create Announcement", link: "/announcements"},
];

export const accountantQuickActions = [
    {title: "Change settings", link: "/settings"},
    {title: "Check Announcements", link: "/announcements"},
    {title: "Update Financial Records", link: "/finance"},
];

export const categories = ["all", "roles"];

export const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday"
]

export const resourceTypes = [
    {label: "PDF", value: "pdf"},
    {label: "Image", value: "image"},
    {label: "Word Document", value: "docs"},
    {label: "Excel", value: "excel"},
];

export const steps: Tour[] = [
    {
        tour: "dashboard-tour",
        steps: [
            {
                icon: "👋",
                title: "Welcome to Academiq",
                content: "This is your central dashboard—everything you need at a glance",
                selector: "#dashboard",
                showControls: true,
                showSkip: true,
                pointerRadius: 10,
                pointerPadding: 8,

            },
            {
                icon: "🔔",
                title: "Notifications",
                content: "Stay updated with alerts, reminders, and important activity.",
                selector: "#notification-dialog",
                showControls: true,
                showSkip: true,
                blockKeyboardControl: true,
                side: "bottom-right",
                pointerRadius: 10,
                pointerPadding: 8,

            },
            {
                icon: "🌗",
                title: "Theme Toggle",
                content: "Switch between light and dark mode for your preferred viewing experience.",
                selector: "#theme-toggle",
                showControls: true,
                showSkip: true,
                side: "bottom-right",
                pointerRadius: 10,
                pointerPadding: 8,
            },
            {
                icon: "🧑‍💼",
                title: "Profile Overview",
                content: "Quickly view your profile details and account information.",
                selector: "#profile-summary",
                showControls: true,
                showSkip: true,
                side: "bottom-right",
                pointerPadding: 8,
            },
            {
                icon: "🏢",
                title: "Organization Switcher",
                content: "Easily switch between organizations if you manage more than one.",
                selector: "#sidebar-header",
                showControls: true,
                showSkip: true,
                side: "top-left",
                pointerRadius: 10,
                pointerPadding: 1,
            },
            {
                icon: "📂",
                title: "Sidebar Links",
                content: "Access all pages and features of the application from here.",
                selector: "#sidebar-content",
                showControls: true,
                showSkip: true,
                side: "right",
                pointerRadius: 10,
                pointerPadding: 8,
            },
            {
                icon: "👣",
                title: "App Tour",
                content: "You can always start the tour at your own time to get a walkthrough of the app",
                selector: "#tour-start",
                showControls: true,
                showSkip: true,
                side: "bottom",
                pointerRadius: 10,
                pointerPadding: 8,
            },
            // {
            //     icon: "📊",
            //     title: "Analytics",
            //     content: "Visual insights to help you understand trends and performance across your organization.",
            //     selector: "#charts",
            //     showControls: true,
            //     showSkip: true,
            //     side: "top",
            //     pointerRadius: 10,
            //     pointerPadding: 8,
            // },
            // {
            //     icon: "⚡",
            //     title: "Activities and Actions",
            //     content: "See recent activity, upcoming events, and access quick actions in one place.",
            //     selector: "#info-cards",
            //     showControls: true,
            //     showSkip: true,
            //     side: "top",
            //     pointerRadius: 10,
            //     pointerPadding: 8,
            // },
            // {
            //     icon: "🧭",
            //     title: "Navigation",
            //     content: "Use the sidebar to move through different sections of the platform.",
            //     selector: "#sidebar",
            //     showControls: true,
            //     showSkip: true,
            //     side: "right",
            //     pointerRadius: 10,
            //     pointerPadding: 8,
            // },
        ]
    }
]
