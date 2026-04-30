import {boolean, date, index, integer, pgTable, text, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {organization, user} from "@/drizzle/schema/auth-schema";
import {classes} from "@/drizzle/schema/class-schema";
import {student} from "@/drizzle/schema/student-schema";
import {sql} from "drizzle-orm";

export const fee = pgTable("fee", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        userId: text("user_id")
            .references(() => user.id, {onDelete: "set null"}),
        studentId: uuid("student_id")
            .notNull()
            .references(() => student.id, {onDelete: "restrict"}),
        classId: uuid("class_id")
            .references(() => classes.id, {onDelete: "restrict"}),
        amount: integer().notNull(),
        paymentDate: date("payment_date").notNull(),
        receiptKey: text("receipt_key"),
        archived: boolean("archived").notNull().default(false),
        archivedAt: timestamp("archived_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        OrgClassIdx: index("org_class_idx").on(t.organizationId, t.classId),
        orgFeePaymentDate: index("org_fee_payment_date_idx")
            .on(t.organizationId, t.paymentDate)
            .where(sql`${t.archived}
            = false`),
        orgFeeReceiptUnique: unique("org_fee_receipt_unique").on(
            t.organizationId,
            t.receiptKey
        )
    }))