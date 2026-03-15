import {index, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";

export const result = pgTable("result", {
        id: uuid().primaryKey().defaultRandom(),
        organizationId: text()
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        name: text("name").notNull(),
        results: text("results").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        resultOrgIndex: index("result_org_idx").on(
            t.organizationId
        ),
        resultNameIndex: index("result_name_idx").on(
            t.name
        ),
    }))