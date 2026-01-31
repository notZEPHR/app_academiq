import {
    AttendanceData,
    ChildAttendanceData,
    ChildPerformanceData,
    EnrollmentData,
    PerformanceData,
    RecentActivityData,
    RevenueData,
    UpcomingEventsData
} from "@/types/utils";

export const getStudentCount = async () => {
    const response = await fetch('/api/get-calls/students', {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok) {
        throw new Error(response.statusText || 'An unexpected error occurred')
    }

    const data: { count: number } = await response.json();
    return data.count;
}

export const getTeacherCount = async () => {
    const response = await fetch('/api/get-calls/teachers', {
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
    const response = await fetch('/api/get-calls/classes', {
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