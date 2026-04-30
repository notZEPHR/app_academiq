import {boolean, date, index, integer, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization, user} from "@/drizzle/schema/auth-schema";
import {sql} from "drizzle-orm";

export const salary = pgTable("salary", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        staffId: text("staff_id")
            .notNull()
            .references(() => user.id, {onDelete: "set null"}),
        category: text().notNull(),
        amount: integer().notNull(),
        paymentDate: date("payment_date").notNull(),
        archived: boolean("archived").notNull().default(false),
        archivedAt: timestamp("archived_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        orgUserSalaryIdx: index("org_user_salary_idx")
            .on(t.organizationId, t.staffId)
            .where(sql`${t.archived}
            = false`),
        orgUserCategory: index("org_user_category_idx")
            .on(t.organizationId, t.category)
            .where(sql`${t.archived}
            = false`),
        orgPaymentDate: index("org_payment_date")
            .on(t.organizationId, t.paymentDate)
            .where(sql`${t.archived}
            = false`),
    }))

