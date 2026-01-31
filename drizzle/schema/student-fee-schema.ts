import {boolean, index, integer, pgEnum, pgTable, timestamp, uuid} from "drizzle-orm/pg-core";
import {student} from "@/drizzle/schema/student-schema";
import {fee} from "@/drizzle/schema/fee-schema";
import {sql} from "drizzle-orm";

export const feeStatus = pgEnum("fee_status", ["paid", "unpaid", "partial"])

export const studentFee = pgTable("student_fee", {
        id: uuid().defaultRandom().primaryKey(),
        studentId: uuid()
            .references(() => student.id, {onDelete: "set null"}),
        feeId: uuid()
            .references(() => fee.id, {onDelete: "set null"}),
        status: feeStatus().notNull(),
        toPay: integer()
            .notNull(),
        amountPaid: integer()
            .default(0)
            .notNull(),
        isPaid: boolean()
            .default(false)
            .notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        idx_fee_class_isPaid: index("idx_fee_org_class_unpaid")
            .on(t.feeId)
            .where(sql`${t.toPay}
            -
            ${t.amountPaid}
            >
            0`),
        studentFeeIdIdx: index("student_fee_id_idx").on(t.feeId)
    }))