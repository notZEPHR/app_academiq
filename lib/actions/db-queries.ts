import {
    Announcement,
    Application,
    ApplicationFunnelData,
    Assignment,
    Attendance,
    AttendanceData,
    AttendanceSummary,
    BehaviorNote,
    ChildAttendance,
    ChildAttendanceData,
    ChildPerformanceData,
    ChildResults,
    ChildSubject,
    Class,
    ClassResults,
    ClassStudents,
    Department,
    DepartmentClasses,
    DepartmentSubjects,
    DepartmentTeachers,
    EnrollmentData,
    Exam,
    Expense,
    Fee,
    Grade,
    Guardian,
    GuardianStudentData,
    Invitation,
    Message,
    Notification,
    PerformanceData,
    Period,
    RecentActivityData,
    Resource,
    ResultsEntry,
    RevenueData,
    RevenueVsExpensesData,
    Salary,
    Staff,
    StudentGuardian,
    StudentInfo,
    StudentStatusDistribution,
    StudentTeacherGrowth,
    Subject,
    Teacher,
    TeacherInfo,
    Timetable,
    UnreadCounts,
    UpcomingEventsData,
    UserIdentity,
    UserSummary
} from "@/types/utils";
import {authClient} from "@/lib/auth/auth-client";
import {Organization} from "better-auth/client";
import {Account} from "better-auth";
import {Role} from "@/lib/sidebar-data";

type ClassAttendance = {
    id: string;
    date?: string;
}

type ChildAttendanceProps = {
    id: string;
    classId: string;
    date?: string;
}

// User Content
export const getUserFromSession = async () => {
    const {data: session} = await authClient.getSession()
    const user = session?.user

    if (!user) return null

    return user as UserIdentity ?? null
}
export const getAllUserSessions = async () => {
    const {data: sessions} = await authClient.listSessions()
    return sessions ?? []
}
export const getUserAccounts = async (): Promise<Account[]> => {
    const {data: accounts} = await authClient.listAccounts()
    return accounts ?? []
}
export const getUserPasskeys = async () => {
    const {data: passkeys} = await authClient.passkey.listUserPasskeys()
    return passkeys ?? []
}
export const getUserOrganizations = async (): Promise<Organization[]> => {
    const {data: organizations} = await authClient.organization.list()
    return organizations ?? []
}
export const getUserInvitations = async (): Promise<Invitation[]> => {
    const {data: invitations} = await authClient.organization.listUserInvitations()
    return invitations ?? []
}
export const getUsersByRole = async (role: string, id?: string | null): Promise<UserSummary[]> => {
    const response = await fetch(`/api/get-calls/users/users-by-role/${role}?id=${id}`, {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return Array.isArray(res) ? res : [];
}
export const getActiveUserRole = async (): Promise<Role> => {
    const response = await fetch("/api/get-calls/users/active-user-role", {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return res
}

// Application Content
export const getAllApplications = async (): Promise<Application[]> => {
    const response = await fetch('/api/get-calls/applications/all-applications', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getGuardianByNida = async (nida: string): Promise<Guardian[]> => {
    const response = await fetch(`/api/get-calls/applications/guardians?nida=${nida}`, {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return res
}

// Messages Content
export const getReceivedMessages = async (): Promise<Message[]> => {
    const response = await fetch('/api/get-calls/messages/received-messages', {
        method: "GET",
        credentials: 'include'
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getSentMessages = async (): Promise<Message[]> => {
    const response = await fetch('/api/get-calls/messages/sent-messages', {
        method: "GET",
        credentials: 'include'
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}

// Student Content
export const getStudentCount = async () => {
    const response = await fetch('/api/get-calls/students/student-count', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data: { count: number } = await response.json();
    return data.count;
}
export const getAllStudents = async () => {
    const response = await fetch('/api/get-calls/students/all-students', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}
export const getStudentById = async (id: string): Promise<StudentInfo[]> => {
    const response = await fetch(`/api/get-calls/students/student-by-id/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}
export const getStudentBehaviourNotes = async (id: string): Promise<BehaviorNote[]> => {
    const response = await fetch(`/api/get-calls/students/student-behaviour-notes/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}
export const getChildResults = async (id: string): Promise<ChildResults[]> => {
    const response = await fetch(`/api/get-calls/results/child-results/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    const {res} = await response.json();

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return res;
}
export const getStudentRecentResults = async (id: string): Promise<ResultsEntry[]> => {
    const response = await fetch(`/api/get-calls/students/student-results/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    const {res} = await response.json();

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return res;
}
export const getStudentAttendance = async (id: string): Promise<AttendanceSummary[]> => {
    const response = await fetch(`/api/get-calls/students/student-attendance/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}
export const getStudentGuardians = async (id: string): Promise<StudentGuardian[]> => {
    const response = await fetch(`/api/get-calls/students/student-guardians/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}
export const getStudentsPerformance = async (): Promise<PerformanceData[]> => {
    const response = await fetch("/api/get-calls/charts/student-performance", {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getChildAttendanceData = async ({childId: id}: { childId?: string }): Promise<ChildAttendanceData[]> => {
    if (!id) {
        throw new Error('Student ID is required')
    }

    const response = await fetch(`/api/get-calls/charts/child-attendance-data/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getChildAttendance = async ({id, classId, date}: ChildAttendanceProps): Promise<ChildAttendance[]> => {
    if (!id || !classId) {
        throw new Error('Invalid or Missing parameters')
    }

    const response = await fetch(`/api/get-calls/attendance/child-attendance/${id}?classId=${classId}&date=${date}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getChildPerformance = async ({childId: id}: { childId?: string }): Promise<ChildPerformanceData[]> => {
    if (!id) {
        throw new Error('Student ID is required')
    }

    const response = await fetch(`/api/get-calls/charts/child-performance/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getStudentMonth = async (): Promise<EnrollmentData[]> => {
    const response = await fetch('/api/get-calls/charts/students', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }
    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getChildTimetable = async ({childId: id, classId}: {
    childId?: string,
    classId?: string
}): Promise<Timetable[]> => {
    if (!id || !classId) {
        throw new Error('Invalid or Missing parameters')
    }

    const response = await fetch(`/api/get-calls/timetable/child-timetable/${id}?classId=${classId}`, {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return res ? res : []
}
export const getApplicationFunnel = async (): Promise<ApplicationFunnelData[]> => {
    const response = await fetch("/api/get-calls/charts/application-funnel", {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return res ? res : []
}

// Teacher Content
export const getTeacherCount = async () => {
    const response = await fetch('/api/get-calls/teachers/teacher-count', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data: { count: number } = await response.json();
    return data.count;
}
export const getTeacherById = async (id: string): Promise<TeacherInfo[]> => {
    const response = await fetch(`/api/get-calls/teachers/teacher-by-id/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}
export const getAllTeachers = async (): Promise<Teacher[]> => {
    const response = await fetch('/api/get-calls/teachers/all-teachers', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getTeacherClasses = async (id: string): Promise<Omit<Class, "department">[]> => {
    const response = await fetch(`/api/get-calls/teachers/teacher-classes/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}
export const getTeacherSubjects = async (id: string): Promise<Pick<Subject, "id" | "name" | "classes">[]> => {
    const response = await fetch(`/api/get-calls/teachers/teacher-subjects/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}
export const getTeacherResume = async (id: string) => {
    const response = await fetch(`/api/get-calls/teachers/teacher-resume/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}


// Class Content
export const getClassSubjects = async (id: string): Promise<Subject[]> => {
    const response = await fetch(`/api/get-calls/classes/class-subjects/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}
export const getClassStudents = async (id: string): Promise<ClassStudents[]> => {
    const response = await fetch(`/api/get-calls/classes/class-students/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}
export const getClassCount = async () => {
    const response = await fetch('/api/get-calls/classes/class-count', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data: { count: number } = await response.json();
    return data.count;
}
export const getAllClasses = async (): Promise<Class[]> => {
    const response = await fetch('/api/get-calls/classes/all-classes', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getChildClasses = async (): Promise<Class[]> => {
    const response = await fetch('/api/get-calls/classes/child-classes', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getClassResults = async (id: string): Promise<ClassResults[]> => {
    const response = await fetch(`/api/get-calls/results/class-results/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return res ? res : []
}
export const getClassTimetable = async (id: string): Promise<Timetable[]> => {
    const response = await fetch(`/api/get-calls/timetable/class-timetable/${id}`, {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return res ? res : []
}
export const getClassAttendance = async ({id, date}: ClassAttendance): Promise<Attendance[]> => {
    const response = await fetch(`/api/get-calls/attendance/class-attendance/${id}?date=${date}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return res ? [res] : []
}
export const getClassStudentCount = async (id: string) => {
    const response = await fetch(`/api/get-calls/classes/class-student-count/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return res ? [res] : []
}

// Assignment Content
export const getAllAssignments = async (): Promise<Assignment[]> => {
    const response = await fetch('/api/get-calls/assignments/all-assignments', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return Array.isArray(res) ? res : [];
}
export const getChildAssignments = async (id: string): Promise<Assignment[]> => {
    const response = await fetch(`/api/get-calls/assignments/child-assignments/${id}`, {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    console.log("The response is:", res)
    return Array.isArray(res) ? res : [];
}

// Exam Content
export const getAllExams = async (): Promise<Exam[]> => {
    const response = await fetch('/api/get-calls/exams/all-exams', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getChildExams = async ({id}: { id: string }): Promise<Exam[]> => {
    const response = await fetch(`/api/get-calls/exams/child-exams/${id}`, {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}

// Subject Content
export const getAllSubjects = async (): Promise<Subject[]> => {
    const response = await fetch('/api/get-calls/subjects/all-subjects', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getChildSubjects = async (): Promise<ChildSubject[]> => {
    const response = await fetch('/api/get-calls/subjects/child-subjects', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}

// Department Content
export const getAllDepartments = async (): Promise<Department[]> => {
    const response = await fetch('/api/get-calls/departments/all-departments', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getDepartmentById = async (id: string): Promise<Department[]> => {
    const response = await fetch(`/api/get-calls/departments/department-by-id/${id}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    const {res} = await response.json()

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return res ? res : []
}
export const getDepartmentTeachers = async (): Promise<DepartmentTeachers[]> => {
    const response = await fetch('/api/get-calls/departments/department-teachers', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getDepartmentClasses = async (): Promise<DepartmentClasses[]> => {
    const response = await fetch('/api/get-calls/departments/department-classes', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getDepartmentSubjects = async (): Promise<DepartmentSubjects[]> => {
    const response = await fetch('/api/get-calls/departments/department-subjects', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}

// Grades Content
export const getAllGrades = async (): Promise<Grade[]> => {
    const response = await fetch('/api/get-calls/grades/all-grades', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return Array.isArray(res) ? res : [];
}

// Resources Content
export const getAllResources = async (): Promise<Resource[]> => {
    const response = await fetch('/api/get-calls/resources/all-resources', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return res ? res : [];
}
export const getResourceByKey = async (key?: string | null) => {
    if (!key) return;
    const response = await fetch(`/api/get-calls/resources/resource-by-key?key=${key}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}

// Period Content
export const getAllPeriods = async (): Promise<Period[]> => {
    const response = await fetch('/api/get-calls/periods/all-periods', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return res ? res : [];
}

// Announcement Content
export const getAllAnnouncements = async (): Promise<Announcement[]> => {
    const response = await fetch('/api/get-calls/announcements/all-announcements', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return res ? res : [];
}

// Unread Content
export const getUnreadCounts = async (): Promise<UnreadCounts> => {
    const response = await fetch('/api/get-calls/unread-counts', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {announcements, messages} = await response.json()

    return {announcements, messages};
}

// Non-Teachers Content
export const getAllNonTeachers = async (): Promise<Staff[]> => {
    const response = await fetch("/api/get-calls/users/staff", {
        method: "GET",
        credentials: "include"
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();
    return res ? res : [];
}

// Financial Content
export const getClassFeeRecords = async (id: string): Promise<Fee[]> => {
    const response = await fetch(`/api/get-calls/finances/fees/get-class-fees/${id}`, {
        method: "GET",
        credentials: "include"
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {fees} = await response.json();
    return fees ? fees : [];
}
export const getChildrenFeeRecords = async (): Promise<Fee[]> => {
    const response = await fetch("/api/get-calls/finances/fees/get-children-fees", {
        method: "GET",
        credentials: "include"
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {fees} = await response.json();
    return fees ? fees : [];
}
export const getExpenseRecords = async (): Promise<Expense[]> => {
    const response = await fetch("/api/get-calls/finances/expenses/get-expenses", {
        method: "GET",
        credentials: "include"
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {expenses} = await response.json();
    return expenses ? expenses : [];
}
export const getSalaryRecordsByCategory = async (category: string): Promise<Salary[]> => {
    const response = await fetch(`/api/get-calls/finances/salaries/get-salaries?category=${category}`, {
        method: "GET",
        credentials: "include"
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {salaries} = await response.json();
    return salaries ? salaries : [];
}
export const getReceiptByKey = async (key: string) => {
    const response = await fetch(`/api/get-calls/finances/receipt-by-key?key=${key}`, {
        method: 'GET',
        headers: {"content-type": "application/json"},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}

// Notification Content
export const getAllNotifications = async (): Promise<Notification[]> => {
    const response = await fetch('/api/get-calls/notifications/all-notifications', {
        method: 'GET',
        credentials: 'include',
    })


    if (!response.ok) {
        throw new Error(response.statusText || "An unexpected error occurred")
    }

    const {res} = await response.json()
    return res
}

// Role Based Content
export const getTotalRevenue = async () => {
    const response = await fetch('/api/get-calls/finances/revenue', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data: { total: number } = await response.json();
    return data.total;
}
export const getTotalExpenses = async () => {
    const response = await fetch('/api/get-calls/finances/expenses/total-expenses', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data: { total: number } = await response.json();
    return data.total;
}
export const getRevenuePerMonth = async (): Promise<RevenueData[]> => {
    const response = await fetch('/api/get-calls/charts/revenue', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getAttendancePerMonth = async (): Promise<AttendanceData[]> => {
    const response = await fetch('/api/get-calls/charts/attendance', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getRevenueAndExpense = async (): Promise<RevenueVsExpensesData[]> => {
    const response = await fetch("/api/get-calls/charts/revenue-expense", {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {distribution} = await response.json();

    return Array.isArray(distribution) ? distribution : [];
}
export const getOutstandingFees = async () => {
    const response = await fetch('/api/get-calls/charts/outstanding-fees', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getUserRecentActivities = async (): Promise<RecentActivityData[]> => {
    const response = await fetch('/api/get-calls/recent-activity-logs', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getUpcomingEvents = async (): Promise<UpcomingEventsData[]> => {
    const response = await fetch('/api/get-calls/upcoming-events', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}
export const getAllChildren = async (): Promise<GuardianStudentData[]> => {
    const response = await fetch("/api/get-calls/children/all-children", {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json()

    return Array.isArray(res) ? res : [];
}
export const getBarData = async (): Promise<StudentTeacherGrowth[]> => {
    const response = await fetch("/api/get-calls/charts/student-teacher-growth", {
        method: "GET",
        credentials: "include"
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data = await response.json()

    return Array.isArray(data) ? data : [];
}
export const getStudentStatusData = async (): Promise<StudentStatusDistribution[]> => {
    const response = await fetch('/api/get-calls/charts/student-status-distribution', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data = await response.json();

    return Array.isArray(data) ? data : [];
}