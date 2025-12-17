import {Department} from "@/types/utils";

type DepartmentItem = Omit<Department, "classes" | "subjects" | "teachers">

export type DepartmentBundle = {
    department: DepartmentItem;
    subjects: string[];
    classes: string[];
    teachers: string[];
};

export function getMockDepartment(id: string): DepartmentBundle {
    return {
        department: {
            id,
            name: "Science",
            head: "Mr.Alex Johnson",
        },
        subjects: ["Physics", "Chemistry", "Biology"],
        classes: ["7A", "7B"],
        teachers: ["Baba", "Mama"],
    };
}
