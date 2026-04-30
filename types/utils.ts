import {statusConfig, teacherStatusConfig} from "@/constants/utils";
import {InvitationStatus} from "better-auth/client";
import React from "react";

type StudentStatus = keyof typeof statusConfig
type TeacherStatus = keyof typeof teacherStatusConfig

export type Gender = "male" | "female";

export type Status = "active" | "suspended" | "expelled" | "inactive";

export type ApplicationStatus = "accepted" | "rejected" | "pending";

export type ApplicationActionType = "accept" | "reject" | "view" | "edit";

export type SubjectActionType = "edit" | "delete";

export type AttendanceStatus = "present" | "absent";

export type NoteType = "positive" | "warning" | "neutral";

export type ExamStatus = "upcoming" | "inProgress" | "completed" | "postponed";

export type AssignmentStatus = "active" | "closed" | "archived"

export type Grades = string;

export type Priority = "high" | "medium" | "low";

export type FeeStatus = "paid" | "unpaid" | "partial";

export type Relationship = "father" | "mother" | "guardian" | "sibling";

export type ResourceType = "pdf" | "image" | "docs" | "excel";


export interface Fields {
    name: string;
    label: string;
    type: string;
    placeholder: string;
}

export interface Organization {
    id: string;
    name: string;
    address: string;
    region: string;
    created_at: string;
    updated_at: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    gender: Gender;
    avatar?: string | null;
}

export interface UserIdentity {
    id: string
    createdAt: Date
    updatedAt: Date
    email: string
    emailVerified: boolean
    name: string
    image?: string | null | undefined
    gender: Gender
    phone?: string | null | undefined
    banned: boolean | null | undefined
    role?: string | null | undefined
    banReason?: string | null | undefined
}

export interface Student {
    id: string;
    organizationId: string;
    name: string;
    gender: Gender;
    dob: string;
    address: string;
    image: string;
    admissionNumber: string;
    guardian1: string;
    guardian2: string;
    class: string;
    classTeacher: string;
    enrollmentDate: string;
    status: StudentStatus;
}

export interface Teacher {
    id: string;
    name: string;
    email: string;
    phone: string;
    gender: Gender;
    nida: string;
    dob: string;
    address: string;
    image: string;
    resume: string;
    hireDate: string;
    headOf: string;
    subjects: string | string[];
    department: string;
    status: TeacherStatus;
}

export interface Guardian {
    id: string;
    name: string;
    email: string;
    phone: string;
    gender: string;
    nida: string;
    image: string;
    address: string;
    zipCode: string;
    region: string;
    relationship: string;
}


export interface Class {
    id: string,
    name: string,
    department: Pick<Department, "id" | "name">
    students: number,
    classTeacher: Pick<Teacher, "id"> & { name: string },
    subjects?: number,
}

export interface ClassStudents {
    id: string;
    name: string;
    students: Pick<Student, "id" | "name">[];
}

export interface Application {
    id: string;
    name: string;
    dateOfBirth: string;
    gender: string;
    photo: string;
    address: string;
    city: string;
    zipCode: string;
    applicationDate: string;
    applicationNumber: string;
    departmentId: string;
    department: string;
    assignedClassId: string;
    assignedClass: string;
    status: ApplicationStatus;
    studentId: string;
    reviewedBy: string;
    reviewedOn: string;
    guardians: Guardian[]
}

export interface Department {
    id: string,
    name: string,
    head: { id: string, name: string },
    classes: Pick<Class, "id" | "name">[]
    subjects: Pick<Subject, "id" | "name">[]
    teachers: Pick<Teacher, "id" | "name">[]
}

export interface DepartmentTeachers {
    id: string;
    name: string;
    teachers: Pick<Teacher, "id" | "name">[];
}

export interface DepartmentClasses {
    id: string;
    name: string;
    classes: Pick<Class, "id" | "name">[];
}

export interface DepartmentSubjects {
    id: string;
    name: string;
    subjects: Pick<Subject, "id" | "name">[];
}

export interface Attendance {
    id: string;
    date: string;
    classname: string
    students: {
        id: string;
        name: string;
        notes: {
            id: string;
            text: string;
            type: string;
            teacher: string;
        }
        status: AttendanceStatus;

    }[];
}

export interface ChildAttendance {
    id: string;
    name: string;
    date: string;
    notes: {
        id: string;
        text: string;
        type: string;
        teacher: string;
    }
    status: AttendanceStatus;
}

export interface Exam {
    id: string;
    name: string;
    date: string;
    startTime: string;
    endTime: string;
    classes: Pick<Class, "id" | "name">[];
    status: ExamStatus;
    archived: boolean;
    description?: string;
}

export interface Result {
    id: string;
    studentName: string;
    class: string;
    position: string;
    students: string;
    exam: string;
    score: string;
    grade: Grades;
}

export type ClassResults = Omit<Result, "studentName" | "position" | "class"> & { class: Pick<Class, "id" | "name"> }

export type Assignment = {
    id: string;
    name: string;
    description: string;
    classes: Pick<Class, "id" | "name">[];
    deadlineDate: string;
    status: AssignmentStatus
}

export type UnreadCounts = {
    announcements: number;
    messages: number;
}

export type AnnouncementAudience =
    "all" | "user_roles"

export type Announcement = {
    id: string;
    name: string;
    date: string;
    audienceType: AnnouncementAudience;
    time: string;
    group: string[];
    priority: Priority;
    isRead: boolean;
}

export type Message = {
    id: string;
    receivers?: {
        id: string;
        name: string;
        image: string;
    }[];
    senderId?: string;
    senderName?: string;
    senderImage?: string;
    title: string;
    preview: string;
    body: string;
    time: string;
    isRead: boolean;
    type: 'sent' | 'received';
}

export interface Resource {
    id: string,
    name: string,
    type: string,
    size: string,
    resourceKey: string,
    uploadDate: string,
}

export interface Revenue {
    id: string;
    name: string;
    amount: string;
}

export type Staff = Pick<Teacher, "id" | "name">

export type Expense = Revenue & {
    date: string;
    receiptKey: string;
}

export type Salary = Omit<Expense, "receiptKey"> & {
    category: string;
}

export type Fee = Expense & {
    class: string
}

export type Payment = Fee & {
    description: string;
}

export type Notification = {
    id: string;
    type: "announcement" | "message";
    title: string;
    description?: string;
    href?: string;
    createdAt: string;
    read: boolean;
}

export interface Invitation {
    id: string
    organizationId: string
    email: string
    role: "member" | "admin" | "owner"
    status: InvitationStatus
    inviterId: string
    expiresAt: Date
    createdAt: Date
}

export type Grade = {
    id: string;
    letterGrade: string;
    minScore: number;
    maxScore: number;
}

export type Period = {
    id: string;
    name: string;
    position: number;
    startTime: string;
    endTime: string;
}

export type Timetable = {
    id: string;
    periodId: string;
    day: string;
    startTime: string;
    endTime: string;
    position: number;
    subject: string;
    subjectId: string;
    teachers: {
        id: string;
        name: string;
        image: string | null;
        hireDate: string;
    }[]
}

export type AdminStats = {
    title: string;
    Icon: React.ComponentType<{ className?: string }>;
    value: string | number | undefined;
    change: string;
}

export type EnrollmentData = {
    name: string;
    students: number;
}

export type StudentTeacherGrowth = {
    name: string;
    students: number;
    teachers: number;
}

export type StudentStatusDistribution = {
    name: string;
    value: number;
    color: string;
}

export type RevenueData = {
    name: string;
    revenue: number;
}

export type AttendanceData = {
    name: string;
    attendance: number;
}

export type PerformanceData = {
    name: string;
    score: number;
    students: number;
}

export type ChildAttendanceData = {
    name: string;
    present: number;
    absent: number;
    late: number;
}

export type ChildPerformanceData = {
    name: string;
    score: number;
}

export type RevenueVsExpensesData = {
    name: string;
    revenue: number;
    expenses: number;
}

export type OutstandingFeesData = {
    name: string;
    amount: number;
}

export type ApplicationFunnelData = {
    name: string;
    accepted: number;
    pending: number;
    rejected: number;
}

export type RecentActivityData = {
    id: string;
    title: string;
    description: string;
}

export type UpcomingEventsData = {
    id: string;
    title: string;
    description: string;
    time: string;
}

export type UserSummary = {
    id: string;
    name: string;
}

export type StudentInfo = {
    id: string;
    name: string;
    admissionNumber: string;
    enrollmentDate: string;
    dateOfBirth: string;
    gender: Gender;
    status: StudentStatus;
    classId: string;
    class: string;
    classTeacher: string;
    averageGrade: string;
    letterGrade: string;
    attendanceRate: string;
    image: string;
}

export type TeacherInfo = {
    id: string;
    name: string;
    email: string;
    phone: string;
    dateOfBirth: string;
    gender: Gender;
    nida: string;
    address: string;
    region: string;
    zipCode: string;
    image: string;
    imageKey: string;
    resumeKey: string;
    hireDate: string;
    department: string;
    subjects: Pick<Subject, "id" | "name">[];
    isDeptHead: boolean;
    headOfDept: string;
    isClassHead: boolean;
    headOfClass: string;
    subjectCount: number;
    status: TeacherStatus;
}

type GuardianChild = Pick<Student, "id" | "name" | "image"> & { classId: string, classname: string }

export type GuardianStudentData = {
    id: string;
    children: GuardianChild[];
}

export type BehaviorNote = {
    id: string;
    date: string;
    note: string;
    type: "positive" | "warning" | "neutral";
};

export type Subject = {
    id: string;
    organizationId: string
    name: string;
    department: Pick<Department, "id" | "name">
    classes: Pick<Class, "id" | "name">[]
    teachers: Pick<Teacher, "id" | "name">[]
};

export type ChildSubject = {
    id: string;
    name: string;
    department: Pick<Department, "id" | "name">
    class: Pick<Class, "id" | "name">
    subjects: Pick<Subject, "id" | "name">[]
};

export type ResultsEntry = {
    id: string;
    assessment: string;
    subject: string;
    grade: string;
    score: number;
    averageGrade: string;
    averageScore: number;
    classPosition: number;
};

export type ChildResults = {
    id: string;
    name: string;
    assessment: string;
    class: string;
    totalStudents: string;
    averageGrade: string;
    averageScore: number;
    classPosition: number;
};

export type AttendanceSummary = {
    id: string;
    present: number;
    absent: number;
    late: number;
    total: number;
};

export type StudentGuardian = Omit<Guardian, "userId">;
export type ApplicationGuardian = Partial<Omit<Guardian, "id" | "image">> & { existing: boolean }