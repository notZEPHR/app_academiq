import {statusConfig} from "@/constants/utils";
import {Gender, Guardian} from "@/types/utils";

export type AcademicStatus = keyof typeof statusConfig;

export type StudentProfile = {
    id: string;
    userId: string;
    name: string;
    gender: Gender;
    dob: string; // ISO
    image: string;
    admissionNumber: string;
    class: string;
    enrollmentDate: string; // ISO
    status: AcademicStatus;
};

export type Subject = {
    code: string;
    name: string;
    teacher: string;
    classroom: string;
};

export type ClassItem = {
    id: string;
    name: string;
    teacher: string;
    schedule: string; // e.g., Mon & Wed, 10:00–11:00
    room: string;
    term: string; // e.g., 2025 – Term 1
    current: boolean;
};

export type GradeEntry = {
    id: string;
    subject: string;
    assessment: string; // Midterm, Final, Quiz 1
    score: number; // 0–100
    teacher: string;
};

export type AttendanceSummary = {
    present: number;
    absent: number;
    late: number;
    total: number;
};

export type BehaviorNote = {
    id: string;
    date: string; // ISO
    note: string;
    type: "positive" | "warning" | "neutral";
};

export type StudentGuardian = Omit<Guardian, "userId">;

export type StudentBundle = {
    student: StudentProfile;
    subjects: Subject[];
    classes: ClassItem[];
    grades: GradeEntry[];
    attendance: AttendanceSummary;
    behaviorNotes: BehaviorNote[];
    guardians: StudentGuardian[];
};

// Placeholder upload-image
const avatar =
    "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=400&auto=format&fit=crop";

export function getMockStudent(id: string): StudentBundle {
    return {
        student: {
            id,
            userId: `U-${id.padStart(5, "0")}`,
            name: "Alex Johnson",
            gender: "Male",
            dob: "2009-04-15",
            image: avatar,
            admissionNumber: "ADM-2023-041",
            class: "7A",
            enrollmentDate: "2023-09-01",
            status: "active",
        },
        subjects: [
            {
                code: "MAT9A",
                name: "Mathematics",
                teacher: "Mrs. Carter",
                classroom: "Room 204",
            },
            {
                code: "ENG9A",
                name: "English",
                teacher: "Mr. Lee",
                classroom: "Room 112",
            },
            {
                code: "SCI9A",
                name: "Science",
                teacher: "Dr. Patel",
                classroom: "Lab 3",
            },
            {
                code: "HIS9A",
                name: "History",
                teacher: "Ms. Nguyen",
                classroom: "Room 305",
            },
        ],
        classes: [
            {
                id: "c1",
                name: "Algebra I",
                teacher: "Mrs. Carter",
                schedule: "Mon & Wed, 10:00–11:00",
                room: "204",
                term: "2025 – T1",
                current: true,
            },
            {
                id: "c2",
                name: "Biology",
                teacher: "Dr. Patel",
                schedule: "Tue & Thu, 11:00–12:00",
                room: "Lab 3",
                term: "2025 – T1",
                current: true,
            },
            {
                id: "c3",
                name: "World History",
                teacher: "Ms. Nguyen",
                schedule: "Fri, 09:00–11:00",
                room: "305",
                term: "2024 – T3",
                current: false,
            },
        ],
        grades: [
            {
                id: "g1",
                subject: "Mathematics",
                assessment: "Midterm",
                score: 88,
                teacher: "Mr. Johnson",
            },
            {
                id: "g2",
                subject: "English",
                assessment: "Essay",
                score: 92,
                teacher: "Mr. Smith",
            },
            {
                id: "g3",
                subject: "Science",
                assessment: "Lab Report",
                score: 85,
                teacher: "Ms. Victory",
            },
            {
                id: "g4",
                subject: "History",
                assessment: "Quiz",
                score: 78,
                teacher: "Ms. Rachel",
            },
        ],
        attendance: {
            present: 46,
            absent: 3,
            late: 2,
            total: 51,
        },
        behaviorNotes: [
            {
                id: "b1",
                date: "2025-10-10",
                note: "Helped a classmate with assignments.",
                type: "positive",
            },
            {
                id: "b2",
                date: "2025-10-22",
                note: "Late to class due to bus delay.",
                type: "neutral",
            },
            {
                id: "b3",
                date: "2025-11-02",
                note: "Disruptive during group activity.",
                type: "warning",
            },
        ],
        guardians: [
            {
                id: "p1",
                name: "Maria Johnson",
                relationship: "Mother",
                email: "maria.johnson@example.com",
                phone: "+1 (555) 111-2222",
                address: "123 Maple St, Springfield",
                nida: "12345678-9012-34569-537",
            },
            {
                id: "p2",
                name: "David Johnson",
                relationship: "Father",
                email: "david.johnson@example.com",
                phone: "+1 (555) 333-4444",
                address: "123 Maple St, Springfield",
                nida: "33209837-3456-90125-537",
            },
        ],
    };
}
