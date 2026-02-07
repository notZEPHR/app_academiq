import {
    AttendanceData,
    AttendanceSummary,
    BehaviorNote,
    ChildAttendanceData,
    ChildPerformanceData,
    Class,
    Department,
    EnrollmentData,
    GradeEntry,
    PerformanceData,
    RecentActivityData,
    RevenueData,
    StudentGuardian,
    StudentInfo,
    Subject,
    Teacher,
    UpcomingEventsData
} from "@/types/utils";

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

export const getStudentsById = async (id: string): Promise<StudentInfo[]> => {
    const response = await fetch("/api/get-calls/students/student-by-id", {
        method: 'GET',
        headers: {"x-student-id": id},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}

export const getStudentBehaviourNotes = async (id: string): Promise<BehaviorNote[]> => {
    const response = await fetch("/api/get-calls/students/student-behaviour-notes", {
        method: 'GET',
        headers: {"x-student-id": id},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}

export const getStudentGrades = async (id: string): Promise<GradeEntry[]> => {
    const response = await fetch("/api/get-calls/students/student-grades", {
        method: 'GET',
        headers: {"x-student-id": id},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}

export const getStudentAttendance = async (id: string): Promise<AttendanceSummary[]> => {
    const response = await fetch("/api/get-calls/students/student-attendance", {
        method: 'GET',
        headers: {"x-student-id": id},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}

export const getStudentGuardians = async (id: string): Promise<StudentGuardian[]> => {
    const response = await fetch("/api/get-calls/students/student-guardians", {
        method: 'GET',
        headers: {"x-student-id": id},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}

export const getClassSubjects = async (id: string): Promise<Subject[]> => {
    const response = await fetch("/api/get-calls/classes/get-subjects", {
        method: 'GET',
        headers: {"x-class-id": id},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    return await response.json();
}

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

export const getClassCount = async () => {
    const response = await fetch('/api/get-calls/classes/get-class-count', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data: { count: number } = await response.json();
    return data.count;
}

export const getTotalRevenue = async () => {
    const response = await fetch('/api/get-calls/revenue', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data: { total: number } = await response.json();
    return data.total;
}

export const getStudentMonth = async (): Promise<EnrollmentData[]> => {
    const response = await fetch('/api/get-calls/charts/students', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }
    const data = await response.json();

    return Array.isArray(data) ? data : [];
}

export const getRevenuePerMonth = async (): Promise<RevenueData[]> => {
    const response = await fetch('/api/get-calls/charts/revenue', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data = await response.json();

    return Array.isArray(data) ? data : [];
}

export const getAttendancePerMonth = async (): Promise<AttendanceData[]> => {
    const response = await fetch('/api/get-calls/charts/attendance', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data = await response.json();

    return Array.isArray(data) ? data : [];
}

export const getStudentsPerformance = async ({subjectName}: { subjectName?: string }): Promise<PerformanceData[]> => {
    if (!subjectName) {
        throw new Error('Subject name is required')
    }

    const response = await fetch('/api/get-calls/charts/student-performance', {
        method: 'GET',
        headers: {"x-subject-name": subjectName},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data = await response.json();

    return Array.isArray(data) ? data : [];
}

export const getChildAttendance = async ({studentId}: { studentId?: string }): Promise<ChildAttendanceData[]> => {
    if (!studentId) {
        throw new Error('Student ID is required')
    }

    const response = await fetch('/api/get-calls/charts/child-attendance', {
        method: 'GET',
        headers: {"x-student-id": studentId},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data = await response.json();

    return Array.isArray(data) ? data : [];
}

export const getChildPerformance = async ({studentId}: { studentId?: string }): Promise<ChildPerformanceData[]> => {
    if (!studentId) {
        throw new Error('Student ID is required')
    }

    const response = await fetch('/api/get-calls/charts/child-performance', {
        method: 'GET',
        headers: {"x-student-id": studentId},
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data = await response.json();

    return Array.isArray(data) ? data : [];
}

export const getRevenueAndExpense = async () => {
    const response = await fetch('/api/get-calls/charts/revenue-expense', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data = await response.json();

    return Array.isArray(data) ? data : [];
}

export const getOutstandingFees = async () => {
    const response = await fetch('/api/get-calls/charts/outstanding-fees', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data = await response.json();

    return Array.isArray(data) ? data : [];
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

export const getAllSubjects = async (): Promise<Subject[]> => {
    const response = await fetch('/api/get-calls/subjects/get-all-subjects', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}

export const getAllDepartments = async (): Promise<Department[]> => {
    const response = await fetch('/api/get-calls/departments/get-all-departments', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
}

export const getAllClasses = async (): Promise<Class[]> => {
    const response = await fetch('/api/get-calls/classes/get-all-classes', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const {res} = await response.json();

    return Array.isArray(res) ? res : [];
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