import {boolean, index, pgTable, text, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {classes} from "@/drizzle/schema/class-schema";
import {period} from "@/drizzle/schema/period-schema";
import {subject} from "@/drizzle/schema/subject-schema";
import {organization} from "@/drizzle/schema/auth-schema";
import {sql} from "drizzle-orm";

export const timetable = pgTable("timetable", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .references(() => organization.id, {onDelete: "cascade"})
            .notNull(),
        classId: uuid("class_id")
            .references(() => classes.id, {onDelete: "cascade"})
            .notNull(),
        periodId: uuid("period_id")
            .references(() => period.id, {onDelete: "cascade"})
            .notNull(),
        day: text().notNull(),
        subjectId: uuid("subject_id")
            .references(() => subject.id, {onDelete: "restrict"})
            .notNull(),
        archived: boolean("archived").notNull().default(false),
        archivedAt: timestamp("archived_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        uniqueOrgPeriod: unique("unique_org_period").on(
            t.organizationId,
            t.periodId,
            t.day
        ),
        orgClassIdIndex: index("org_class_id_idx")
            .on(t.organizationId, t.classId, t.day)
            .where(sql`${t.archived}
            = false`),
        orgDayIndex: index("org_day_idx")
            .on(t.organizationId, t.day)
            .where(sql`${t.archived}
            = false`),
    }))