import {pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {department} from "@/drizzle/schema/department-schema";
import {organization} from "@/drizzle/schema/auth-schema";

export const subject = pgTable("subject", {
    id: uuid().defaultRandom().primaryKey(),
    organizationId: text()
        .notNull()
        .references(() => organization.id, {onDelete: "cascade"}),
    departmentId: uuid()
        .notNull()
        .references(() => department.id, {onDelete: "restrict"}),
    name: text().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => new Date())
        .notNull(),
})