import z from "zod";

export const SignUpSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: z.string().default("admin"),
});

export const SignInSchema = z.object({
    email: z.email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

export const forgotPasswordSchema = z.object({
    email: z.email("Invalid email address"),
});

export const resetPasswordSchema = z
    .object({
        password: z.string().min(6, "Password must be at least 6 characters"),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

export const TwoFactorSchema = z.object({
    code: z.string().length(6, "Code must be 6 digits"),
});

export const AddUserSchema = z.object({
    email: z.email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: z.enum(["admin", "teacher", "student", "parent"]),
});


// Form schema for each step in student registration
export const personalInfoSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    gender: z.string().min(1, "Please choose a gender"),
    dateOfBirth: z.string().min(1, "Please choose a date of birth"),
    image: z.instanceof(File, {message: "Please upload a photo"}),
});

export const addressSchema = z.object({
    address: z.string().min(5, "Address must be at least 5 characters"),
    city: z.string().min(2, "City must be at least 2 characters"),
    zipCode: z.string().min(5, "Zip code must be at least 5 characters"),
});

export const guardian1Schema = z.object({
    guardian1name: z.string().min(2, "First name must be at least 2 characters"),
    guardian1phone: z
        .string()
        .min(10, "Phone Number must have 10 digits")
        .max(10, "Phone Number must have 10 digits"),
    guardian1email: z.email("Please enter a valid email address"),
    guardian1nida: z.string().min(1, "Please provide a National ID (NIDA)"),
    guardian1relationship: z.string().min(1, "Please choose a relationship"),
    guardian1address: z.string().min(5, "Address must be at least 5 characters"),
});

export const guardian2Schema = z.object({
    guardian2name: z.string().min(2, "First name must be at least 2 characters"),
    guardian2phone: z
        .string()
        .min(10, "Phone Number must have 10 digits")
        .max(10, "Phone Number must have 10 digits"),
    guardian2email: z.email("Please enter a valid email address"),
    guardian2nida: z.string().min(1, "Please provide a National ID (NIDA)"),
    guardian2relationship: z.string().min(1, "Please choose a relationship"),
    guardian2address: z.string().min(5, "Address must be at least 5 characters"),
});

export const schoolInfoSchema = z.object({
    admissionNumber: z.string().min(3, "Username must be at least 3 characters"),
    enrollmentDate: z.string().min(1, "Please choose an enrollment date"),
    class: z.string().min(1, "Please choose a class"),
    // Auto-filled based on selected class
    classTeacher: z.string().optional(),
});

// Form schema for each step in teacher registration
export const teacherPersonalInfoSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    gender: z.string().min(1, "Please choose a gender"),
    nida: z.string().min(1, "Please provide a National Identification Number"),
    dateOfBirth: z.string().min(1, "Please choose a date of birth"),
    image: z.instanceof(File).nullable().refine((file) => file !== null, "Please upload a photo"),
});

export const teacherAddressSchema = z.object({
    address: z.string().min(5, "Address must be at least 5 characters"),
    city: z.string().min(2, "City must be at least 2 characters"),
    zipCode: z.string().min(5, "Zip code must be at least 5 characters"),
});

export const teacherSchoolInfoSchema = z.object({
    hireDate: z.string().min(1, "Please choose a hire date"),
    department: z.string().min(1, "Please choose a department"),
    headOf: z.string().min(1, "Please choose a class"),
    subject: z.string().min(1, "Please choose a subject"),
});

// Form Schema for adding a class
export const addClassSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    teacher: z.string().min(1., "Please choose a class teacher"),
    department: z.string().min(1., "Please choose a department"),
    students: z.string().min(1., "Please choose students"),
});

export const addDepartmentSchema = z.object({
    name: z.string().min(2, "Department name must be at least 2 characters"),
    head: z.string().min(2, "Head of department must be at least 2 characters"),
});

const attendanceStatusEnum = z.enum(["present", "absent"])

export const addAttendanceSchema = z.object({
    class: z.string().min(1, "Class name must be at least 1 characters"),
    attendance: z.record(
        z.string(),
        attendanceStatusEnum,
    ).refine(
        (value) => Object.keys(value).length > 0,
        "Attendance map cannot be empty"
    ),
    notes: z.record(
        z.string(),
        z.string().optional().nullable()
    )
});

export const addExamSchema = z.object({
    type: z.string().min(2, "Type must be at least 2 characters"),
    class: z.array(z.string().min(1)).min(1, "Please select atleast one class"),
    date: z.string().min(1, "Please select a date"),
    status: z.string().min(1., "Please select the status"),
});

// Excel file will contain, class name, average grade, average score, all students with their subjects and
// respective marks
export const uploadResultSchema = z.object({
    exam: z.string().min(1., "Exam must be atleast 1 characters"),
    results: z.instanceof(File).nullable().refine((file) => file !== null, "Excel file is required"),
})