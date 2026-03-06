import {date, index, integer, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization, user} from "@/drizzle/schema/auth-schema";
import {classes} from "@/drizzle/schema/class-schema";

export const fee = pgTable("fee", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        userId: text("user_id")
            .references(() => user.id, {onDelete: "set null"}),
        classId: uuid("class_id")
            .references(() => classes.id, {onDelete: "restrict"}),
        name: text().notNull(),
        amount: integer().notNull(),
        paymentDate: date("payment_date").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        OrgClassIdx: index("org_class_idx").on(t.organizationId, t.classId),
        orgFeePaymentDate: index("org_fee_payment_date_idx").on(
            t.organizationId,
            t.paymentDate
        )
    }))