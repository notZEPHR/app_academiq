import {boolean, index, integer, pgTable, text, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {organization, user} from "@/drizzle/schema/auth-schema";
import {sql} from "drizzle-orm";

export const expense = pgTable("expense", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        userId: text("user_id")
            .references(() => user.id, {onDelete: "set null"}),
        name: text().notNull(),
        amount: integer("amount").notNull(),
        expenseDate: timestamp("expense_date").notNull(),
        receiptKey: text(),
        archived: boolean("archived").notNull().default(false),
        archivedAt: timestamp("archived_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        expenseOrgExpenseDate: index("expense_org_expense_date_idx")
            .on(t.organizationId, t.expenseDate)
            .where(sql`${t.archived}
            = false`),
        orgExpenseReceiptUnique: unique("org_expense_receipt_unique").on(
            t.organizationId,
            t.receiptKey
        ),
    }))