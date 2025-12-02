import {type ClassValue, clsx} from "clsx";
import {twMerge} from "tailwind-merge";
import z from "zod";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const forgotPasswordSchema = z.object({
    email: z.email("Invalid email address"),
});

export const SignUpSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: z.string().default("admin"),
})

export const SignInSchema = z.object({
    email: z.email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
})

export const TwoFactorSchema = z.object({
    code: z.string().length(6, "Code must be 6 digits"),
});

export const AddUserSchema = z.object({
    email: z.email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    role: z.enum(["admin", "teacher", "student", "parent"]),
});
