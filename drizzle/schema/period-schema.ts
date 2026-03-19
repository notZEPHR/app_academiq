import {integer, pgTable, text, time, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";

export const period = pgTable("period", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        name: text("name").notNull(),
        position: integer("position").notNull(),
        startTime: time("start_time").notNull(),
        endTime: time("end_time").notNull(),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        uniquePeriodName: unique("unique_period_name").on(
            t.organizationId,
            t.name
        ),
        uniqueStartTime: unique("unique_start_time").on(
            t.organizationId,
            t.startTime
        ),
        uniquePosition: unique("unique_position").on(
            t.organizationId,
            t.position
        )
    }))