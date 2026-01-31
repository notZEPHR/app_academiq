import {date, index, integer, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization, user} from "@/drizzle/schema/auth-schema";

export const expense = pgTable("expense", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text()
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        userId: text()
            .references(() => user.id, {onDelete: "set null"}),
        name: text().notNull(),
        amount: integer("amount").notNull(),
        expenseDate: date("expense_date").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        expenseOrgExpenseDate: index("expense_org_expense_date_idx").on(
            t.organizationId,
            t.expenseDate
        )
    }))