import {boolean, index, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";
import {sql} from "drizzle-orm";

export const result = pgTable("result", {
        id: uuid().primaryKey().defaultRandom(),
        organizationId: text()
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        name: text("name").notNull(),
        results: text("results").notNull(),
        archived: boolean("archived").notNull().default(false),
        archivedAt: timestamp("archived_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        resultOrgIndex: index("result_org_idx")
            .on(t.organizationId)
            .where(sql`${t.archived}
            = false`),
        resultNameIndex: index("result_name_idx")
            .on(t.name)
            .where(sql`${t.archived}
            = false`),
    }))