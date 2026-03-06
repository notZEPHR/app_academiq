import {pgEnum} from "drizzle-orm/pg-core";

export const genders = pgEnum("gender", ["male", "female"])
export const applicationStatus = pgEnum("application_status", ["accepted", "pending", "rejected"])
export const announcementCategory = pgEnum("announcement_category", ["all", "roles"])
export const noteTypes = pgEnum("types", ["positive", "neutral", "warning"])
export const noteCategories = pgEnum("categories", ["attendance", "ethics"])
export const relationships = pgEnum("relationships", ["father", "mother", "guardian", "sibling"])
export const attendanceStatus = pgEnum("attendance_status", ["present", "absent", "late"])
export const feeStatus = pgEnum("fee_status", ["paid", "unpaid", "partial"])
export const studentStatus = pgEnum("student_status", ["active", "suspended", "expelled", "inactive"])
export const teacherStatus = pgEnum("teacher_status", ["active", "suspended", "inactive"])