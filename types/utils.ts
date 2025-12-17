import {statusConfig} from "@/constants/utils";

type StudentStatus = keyof typeof statusConfig
type TeacherStatus = keyof typeof statusConfig


export type Status = "active" | "suspended" | "expelled";

export type ApplicationStatus = "accepted" | "rejected" | "pending";

export type ApplicationActionType = "accept" | "reject" | "view";

export type AttendanceStatus = "present" | "absent";

export type ExamStatus = "upcoming" | "inProgress" | "completed";

export type Grades = "A" | "B" | "C" | "D" | "F";

export type Priority = "high" | "medium" | "low";

export type FeeStatus = "paid" | "unpaid" | "partial";


export interface Fields {
    name: string;
    label: string;
    type: string;
    placeholder: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: "admin" | "teacher" | "parent" | "accountant";
    avatar?: string;
}

export interface Student {
    id: string;
    name: string;
    gender: "Male" | "Female";
    dob: string;
    address: string;
    image: string;
    guardian1: string;
    guardian2: string;
    admissionNumber: string;
    class: string;
    classTeacher: string;
    enrollmentDate: string;
    status: StudentStatus;
}

export interface Teacher {
    id: string;
    userId: string;
    name: string;
    email: string;
    phone: string;
    gender: "Male" | "Female";
    nida: string;
    dob: string;
    address: string;
    image: string;
    resume: string;
    hireDate: string;
    headOf: string;
    subject: string;
    department: string;
    status: TeacherStatus;
}

export interface Guardian {
    id: string;
    userId: string;
    name: string;
    email: string;
    phone: string;
    nida: string;
    address: string;
    relationship: string;
}

export interface Class {
    id: string,
    name: string,
    students: string,
    teacher: string,
    department: string,
}

export interface Application {
    id: string;
    name: string;
    class: string;
    applicationDate: string;
    assignee: string;
    status: ApplicationStatus;
}

export interface Department {
    id: string,
    name: string,
    head: string,
    classes: string[],
    teachers: string[],
    subjects: string[],
}

export interface Attendance {
    id: string;
    studentName: string;
    date: string;
    class: string;
    status: AttendanceStatus;
}

export interface Exam {
    id: string;
    name: string;
    date: string;
    class: string;
    status: ExamStatus;
}

export interface Result {
    id: string;
    class: string;
    exam: string;
    students: string;
    score: string;
    grade: Grades;
}

interface Content {
    day: string;
    subject: string;
}

export interface Timetable {
    id: string;
    time: string;
    data: Content[]
}

export type Assignment = Omit<Exam, "status">

export type AnnouncementCategory =
    "all"
    | "departments"
    | "classes"
    | "roles"

export type Announcement = Omit<Exam, "class" | "status"> & {
    category: AnnouncementCategory;
    group: string[];
    priority: Priority;
    unread: boolean;
}

export interface Message {
    id: number;
    receiver: string[];
    title: string;
    preview: string;
    body: string;
    time: string;
    unread: boolean;
}

export interface Resource {
    id: string,
    name: string,
    type: string,
    size: string,
    category: string,
    uploadDate: string,
}

export interface Revenue {
    id: string;
    name: string;
    amount: string;
}

export type Expense = Revenue & {
    date: string;
}

export type Salary = Expense & {
    category: string;
}

export type Fee = Expense & {
    class: string;
    status: FeeStatus
}