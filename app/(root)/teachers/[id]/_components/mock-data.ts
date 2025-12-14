import {Teacher} from "@/types/utils";

export type TeacherProfile = Teacher

export type TeacherSubject = {
    name: string;
    class: string; // e.g., Grade 10
    room: string;
};

export type TeacherClass = {
    id: string;
    name: string; // e.g., Grade 10 – A
    role: "Class Teacher";
    size: number;
    term: string; // e.g., 2025 – T1
};

export type ScheduleEntry = {
    id: string;
    day: "Mon" | "Tue" | "Wed" | "Thu" | "Fri";
    time: string; // 10:00–11:00
    subject: string;
    class: string;
    room: string;
};

export type TeacherNote = {
    id: string;
    date: string; // ISO
    title: string;
    message: string;
    type: "info" | "warning" | "success";
};

export type TeacherBundle = {
    teacher: TeacherProfile;
    subjects: TeacherSubject[];
    classes: TeacherClass[];
    schedule: ScheduleEntry[];
    notes: TeacherNote[];
};

const avatar =
    "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=400&auto=format&fit=crop";

const resume = "https://ontheline.trincoll.edu/images/bookdown/sample-local-pdf.pdf"

export function getMockTeacher(id: string): TeacherBundle {
    return {
        teacher: {
            id,
            userId: `T-${id.padStart(5, "0")}`,
            name: "Dr. Sarah Williams",
            email: "sarah.williams@example.com",
            phone: "+1 (555) 987-6543",
            gender: "Female",
            nida: "1234-5678-9012-3456",
            dob: "1985-06-12",
            address: "456 Oak Ave, Springfield",
            image: avatar,
            resume: resume,
            hireDate: "2012-08-20",
            headOf: "7A",
            subject: "Mathematics",
            department: "Science",
            status: "active",
        },
        subjects: [
            {name: "Mathematics", class: "6C", room: "10"},
            {name: "Algebra I", class: "7B", room: "12"},
        ],
        classes: [
            {
                id: "c1",
                name: "7A",
                role: "Class Teacher",
                size: 32,
                term: "2025 – T1",
            },
        ],
        schedule: [
            {
                id: "s1",
                day: "Mon",
                time: "09:00–10:00",
                subject: "Mathematics",
                class: "G10-A",
                room: "204",
            },
            {
                id: "s2",
                day: "Wed",
                time: "11:00–12:00",
                subject: "Algebra I",
                class: "G9-B",
                room: "203",
            },
            {
                id: "s3",
                day: "Fri",
                time: "10:00–12:00",
                subject: "Mathematics",
                class: "G10-A",
                room: "204",
            },
        ],
        notes: [
            {
                id: "n1",
                date: "2025-11-20",
                title: "Department Meeting",
                message: "Science dept. sync at 3 PM.",
                type: "info",
            },
            {
                id: "n2",
                date: "2025-11-28",
                title: "Exam Prep",
                message: "Finalize midterm review materials.",
                type: "warning",
            },
        ],
    };
}
