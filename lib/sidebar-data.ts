import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  FileText,
  MessageSquare,
  DollarSign,
  Settings,
  BarChart3,
  Bell,
  FolderOpen,
  UserPlus,
  ClipboardList,
  Clock,
  Award,
  School,
  UserCheck,
} from "lucide-react";

export type Role = "admin" | "teacher" | "student" | "parent";

export interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const getSidebarData = (role: Role): NavGroup[] => {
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

  switch (role) {
    case "admin":
      return [
        ...baseNav,
        {
          title: "Management",
          items: [
            { title: "Students", url: "/students", icon: Users },
            { title: "Teachers", url: "/teachers", icon: GraduationCap },
            { title: "Classes", url: "/classes", icon: School },
            { title: "Admissions", url: "/admissions", icon: UserPlus },
          ],
        },
        {
          title: "Academic",
          items: [
            { title: "Attendance", url: "/attendance", icon: UserCheck },
            { title: "Exams", url: "/exams", icon: FileText },
            { title: "Results", url: "/results", icon: Award },
            { title: "Timetable", url: "/timetable", icon: Calendar },
            { title: "Assignments", url: "/assignments", icon: ClipboardList },
          ],
        },
        {
          title: "Communication",
          items: [
            { title: "Announcements", url: "/announcements", icon: Bell, badge: 3 },
            { title: "Messages", url: "/messages", icon: MessageSquare, badge: 5 },
          ],
        },
        {
          title: "Resources",
          items: [
            { title: "Library", url: "/resources", icon: FolderOpen },
            { title: "Finance", url: "/finance", icon: DollarSign },
          ],
        },
        {
          title: "System",
          items: [
            { title: "Analytics", url: "/analytics", icon: BarChart3 },
            { title: "Settings", url: "/settings", icon: Settings },
          ],
        },
      ];

    case "teacher":
      return [
        ...baseNav,
        {
          title: "My Classes",
          items: [
            { title: "Classes", url: "/classes", icon: School },
            { title: "Students", url: "/students", icon: Users },
          ],
        },
        {
          title: "Academic",
          items: [
            { title: "Attendance", url: "/attendance", icon: UserCheck },
            { title: "Exams", url: "/exams", icon: FileText },
            { title: "Results", url: "/results", icon: Award },
            { title: "Assignments", url: "/assignments", icon: ClipboardList },
          ],
        },
        {
          title: "Communication",
          items: [
            { title: "Announcements", url: "/announcements", icon: Bell, badge: 2 },
            { title: "Messages", url: "/messages", icon: MessageSquare, badge: 4 },
          ],
        },
        {
          title: "Resources",
          items: [
            { title: "Library", url: "/resources", icon: FolderOpen },
          ],
        },
        {
          title: "Settings",
          items: [
            { title: "Settings", url: "/settings", icon: Settings },
          ],
        },
      ];

    case "student":
      return [
        ...baseNav,
        {
          title: "Academic",
          items: [
            { title: "My Classes", url: "/classes", icon: School },
            { title: "Attendance", url: "/attendance", icon: UserCheck },
            { title: "Exams", url: "/exams", icon: FileText },
            { title: "Results", url: "/results", icon: Award },
            { title: "Assignments", url: "/assignments", icon: ClipboardList },
            { title: "Timetable", url: "/timetable", icon: Calendar },
          ],
        },
        {
          title: "Communication",
          items: [
            { title: "Announcements", url: "/announcements", icon: Bell, badge: 5 },
            { title: "Messages", url: "/messages", icon: MessageSquare, badge: 2 },
          ],
        },
        {
          title: "Resources",
          items: [
            { title: "Library", url: "/resources", icon: FolderOpen },
            { title: "Finance", url: "/finance", icon: DollarSign },
          ],
        },
        {
          title: "Settings",
          items: [
            { title: "Settings", url: "/settings", icon: Settings },
          ],
        },
      ];

    case "parent":
      return [
        ...baseNav,
        {
          title: "Children",
          items: [
            { title: "My Children", url: "/children", icon: Users },
          ],
        },
        {
          title: "Academic",
          items: [
            { title: "Attendance", url: "/attendance", icon: UserCheck },
            { title: "Results", url: "/results", icon: Award },
            { title: "Assignments", url: "/assignments", icon: ClipboardList },
            { title: "Timetable", url: "/timetable", icon: Calendar },
          ],
        },
        {
          title: "Communication",
          items: [
            { title: "Announcements", url: "/announcements", icon: Bell, badge: 1 },
            { title: "Messages", url: "/messages", icon: MessageSquare, badge: 3 },
          ],
        },
        {
          title: "Resources",
          items: [
            { title: "Finance", url: "/finance", icon: DollarSign },
          ],
        },
        {
          title: "Settings",
          items: [
            { title: "Settings", url: "/settings", icon: Settings },
          ],
        },
      ];

    default:
      return baseNav;
  }
};

