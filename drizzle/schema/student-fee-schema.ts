import {boolean, index, integer, pgTable, timestamp, uuid} from "drizzle-orm/pg-core";
import {student} from "@/drizzle/schema/student-schema";
import {fee} from "@/drizzle/schema/fee-schema";
import {sql} from "drizzle-orm";
import {feeStatus} from "@/drizzle/enums";

export const studentFee = pgTable("student_fee", {
        id: uuid().defaultRandom().primaryKey(),
        studentId: uuid("student_id")
            .references(() => student.id, {onDelete: "set null"}),
        feeId: uuid("fee_id")
            .references(() => fee.id, {onDelete: "set null"}),
        status: feeStatus().notNull(),
        toPay: integer("to_pay")
            .notNull(),
        amountPaid: integer("amount_paid")
            .default(0)
            .notNull(),
        isPaid: boolean("is_paid")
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