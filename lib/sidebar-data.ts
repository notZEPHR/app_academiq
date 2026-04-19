import {
    Award,
    BadgePercent,
    BarChart3,
    Bell,
    Building2,
    Calendar,
    ClipboardList,
    DollarSign,
    FileText,
    FolderOpen,
    GraduationCap,
    LayoutDashboard,
    LibraryBig,
    MessageSquare,
    PersonStanding,
    School,
    Settings,
    UserCheck,
    UserPlus,
    Users,
} from "lucide-react";
import React from "react";

export const ROLES = [
    "admin",
    "teacher",
    "parent",
    "accountant",
    "secretary",
    "user"
] as const;

export type Role = (typeof ROLES)[number];

export interface NavItem {
    title: string;
    url: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number | null
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export const getSidebarData = (user_role: Role, announcements?: number | null, messages?: number | null): NavGroup[] => {

    const baseNav: NavGroup[] = [
        {
            title: "Main",
            items: [
                {
                    title: "Dashboard",
                    url: "/",
                    icon: LayoutDashboard,
                },
            ],
        },
    ];

    switch (user_role) {
        case "admin":
            return [
                ...baseNav,
                {
                    title: "Management",
                    items: [
                        {title: "Students", url: "/students", icon: Users},
                        {title: "Teachers", url: "/teachers", icon: GraduationCap},
                        {title: "Classes", url: "/classes", icon: School},
                        {title: "Applications", url: "/applications", icon: UserPlus},
                        {title: "Departments", url: "/departments", icon: Building2},
                    ],
                },
                {
                    title: "Academic",
                    items: [
                        {title: "Subjects", url: "/subjects", icon: LibraryBig},
                        {title: "Attendance", url: "/attendance", icon: UserCheck},
                        {title: "Exams", url: "/exams", icon: FileText},
                        {title: "Results", url: "/results", icon: Award},
                        {title: "Grades", url: "/grades", icon: BadgePercent},
                        {title: "Timetable", url: "/timetable", icon: Calendar},
                        {title: "Assignments", url: "/assignments", icon: ClipboardList},
                    ],
                },
                {
                    title: "Communication",
                    items: [
                        {
                            title: "Announcements",
                            url: "/announcements",
                            icon: Bell,
                            badge: announcements === 0 ? null : announcements,
                        },
                        {
                            title: "Messages",
                            url: "/messages",
                            icon: MessageSquare,
                            badge: messages === 0 ? null : messages,
                        },
                    ],
                },
                {
                    title: "Resources",
                    items: [
                        {title: "Library", url: "/resources", icon: FolderOpen},
                        {title: "Finance", url: "/finance", icon: DollarSign},
                    ],
                },
                {
                    title: "System",
                    items: [
                        {title: "Analytics", url: "/analytics", icon: BarChart3},
                        {title: "Settings", url: "/settings", icon: Settings},
                    ],
                },
            ];

        case "secretary":
            return [
                ...baseNav,
                {
                    title: "Management",
                    items: [
                        {title: "Students", url: "/students", icon: Users},
                        {title: "Teachers", url: "/teachers", icon: GraduationCap},
                        {title: "Classes", url: "/classes", icon: School},
                        {title: "Applications", url: "/applications", icon: UserPlus},
                        {title: "Departments", url: "/departments", icon: Building2},
                    ],
                },
                {
                    title: "Academic",
                    items: [
                        {title: "Exams", url: "/exams", icon: FileText},
                        {title: "Results", url: "/results", icon: Award},
                        {title: "Grades", url: "/grades", icon: BadgePercent},
                        {title: "Timetable", url: "/timetable", icon: Calendar},
                    ],
                },
                {
                    title: "Communication",
                    items: [
                        {
                            title: "Announcements",
                            url: "/announcements",
                            icon: Bell,
                            badge: announcements === 0 ? null : announcements,
                        },
                        {
                            title: "Messages",
                            url: "/messages",
                            icon: MessageSquare,
                            badge: messages === 0 ? null : messages,
                        },
                    ],
                },
                {
                    title: "Resources",
                    items: [
                        {title: "Library", url: "/resources", icon: FolderOpen},
                    ],
                },
                {
                    title: "System",
                    items: [
                        {title: "Settings", url: "/settings", icon: Settings},
                    ],
                },
            ];

        case "teacher":
            return [
                ...baseNav,
                {
                    title: "My Classes",
                    items: [
                        {title: "Classes", url: "/classes", icon: School},
                        {title: "Students", url: "/students", icon: Users},
                    ],
                },
                {
                    title: "Academic",
                    items: [
                        {title: "Subjects", url: "/subjects", icon: LibraryBig},
                        {title: "Attendance", url: "/attendance", icon: UserCheck},
                        {title: "Exams", url: "/exams", icon: FileText},
                        {title: "Results", url: "/results", icon: Award},
                        {title: "Grades", url: "/grades", icon: BadgePercent},
                        {title: "Timetable", url: "/timetable", icon: Calendar},
                        {title: "Assignments", url: "/assignments", icon: ClipboardList},
                    ],
                },
                {
                    title: "Communication",
                    items: [
                        {
                            title: "Announcements",
                            url: "/announcements",
                            icon: Bell,
                            badge: announcements === 0 ? null : announcements,
                        },
                        {
                            title: "Messages",
                            url: "/messages",
                            icon: MessageSquare,
                            badge: messages === 0 ? null : messages,
                        },
                    ],
                },
                {
                    title: "Resources",
                    items: [{title: "Library", url: "/resources", icon: FolderOpen}],
                },
                {
                    title: "Settings",
                    items: [{title: "Settings", url: "/settings", icon: Settings}],
                },
            ];

        case "parent":
            return [
                ...baseNav,
                {
                    title: "Management",
                    items: [
                        {title: "My Child", url: "/children", icon: PersonStanding},
                        {title: "Classes", url: "/classes", icon: School},
                    ],
                },
                {
                    title: "Academic",
                    items: [
                        {title: "Subjects", url: "/subjects", icon: LibraryBig},
                        {title: "Attendance", url: "/attendance", icon: UserCheck},
                        {title: "Exams", url: "/exams", icon: FileText},
                        {title: "Results", url: "/results", icon: Award},
                        {title: "Grades", url: "/grades", icon: BadgePercent},
                        {title: "Timetable", url: "/timetable", icon: Calendar},
                        {title: "Assignments", url: "/assignments", icon: ClipboardList},
                    ],
                },
                {
                    title: "Communication",
                    items: [
                        {
                            title: "Announcements",
                            url: "/announcements",
                            icon: Bell,
                            badge: announcements === 0 ? null : announcements,
                        },
                        {
                            title: "Messages",
                            url: "/messages",
                            icon: MessageSquare,
                            badge: messages === 0 ? null : messages,
                        },
                    ],
                },
                {
                    title: "Resources",
                    items: [
                        {title: "Library", url: "/resources", icon: FolderOpen},
                        {title: "Finance", url: "/finance", icon: DollarSign},
                    ],
                },
                {
                    title: "Settings",
                    items: [{title: "Settings", url: "/settings", icon: Settings}],
                },
            ];

        case "accountant":
            return [
                ...baseNav,
                {
                    title: "Communication",
                    items: [
                        {
                            title: "Announcements",
                            url: "/announcements",
                            icon: Bell,
                            badge: announcements === 0 ? null : announcements,
                        },
                        {
                            title: "Messages",
                            url: "/messages",
                            icon: MessageSquare,
                            badge: messages === 0 ? null : messages,
                        },
                    ],
                },
                {
                    title: "Resources",
                    items: [{title: "Finance", url: "/finance", icon: DollarSign}],
                },
                {
                    title: "Settings",
                    items: [{title: "Settings", url: "/settings", icon: Settings}],
                },
            ];

        case "user":
            return []

        default:
            return baseNav;
    }
};
