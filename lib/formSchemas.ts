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
    gender: z.string("Please choose a gender"),
    dateOfBirth: z.string("Please choose a date of birth"),
    image: z.file("Please upload a photo"),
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
    guardian1nida: z.string("Please enter a valid email address"),
    guardian1relationship: z.string("Please choose a relationship"),
    guardian1address: z.string().min(5, "Address must be at least 5 characters"),
});

export const guardian2Schema = z.object({
    guardian2name: z.string().min(2, "First name must be at least 2 characters"),
    guardian2phone: z
        .string()
        .min(10, "Phone Number must have 10 digits")
        .max(10, "Phone Number must have 10 digits"),
    guardian2email: z.email("Please enter a valid email address"),
    guardian2nida: z.string("Please enter a valid email address"),
    guardian2relationship: z.string("Please choose a relationship"),
    guardian2address: z.string().min(5, "Address must be at least 5 characters"),
});

export const schoolInfoSchema = z.object({
    admissionNumber: z.string().min(3, "Username must be at least 3 characters"),
    enrollmentDate: z.string("Please choose a enrollment date"),
    class: z.string("Please choose a class"),
    // Auto-filled based on selected class
    classTeacher: z.string().optional(),
});

// Form schema for each step in teacher registration
export const teacherPersonalInfoSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    gender: z.string("Please choose a gender"),
    nida: z.string("Please provide a National Identification Number"),
    dateOfBirth: z.string("Please choose a date of birth"),
    image: z.file("Please upload a photo"),
});

export const teacherAddressSchema = z.object({
    address: z.string().min(5, "Address must be at least 5 characters"),
    city: z.string().min(2, "City must be at least 2 characters"),
    zipCode: z.string().min(5, "Zip code must be at least 5 characters"),
});

export const teacherSchoolInfoSchema = z.object({
    hireDate: z.string("Please choose a hire date"),
    department: z.string("Please choose a department"),
    headOf: z.string("Please choose a class"),
    subject: z.string("Please choose a subject"),
});