import {boolean, check, index, integer, pgTable, text, timestamp, uniqueIndex, uuid} from "drizzle-orm/pg-core";
import {organization} from "@/drizzle/schema/auth-schema";
import {relations, sql} from "drizzle-orm";

export const grades = pgTable("grades", {
        id: uuid("id").defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        letterGrade: text("letter_grade").notNull(),
        minScore: integer("min_score").notNull(),
        maxScore: integer("max_score").notNull(),
        points: integer("points").notNull(),
        archived: boolean("archived").notNull().default(false),
        archivedAt: timestamp("archived_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (table) => ({
        uniqueOrgGrade: uniqueIndex("grades_org_letter_unique").on(
            table.organizationId,
            table.letterGrade
        ),
        orgGradeArchived: index("org_grade_archived")
            .on(table.organizationId)
            .where(sql`${table.archived}
            = false`),
        validScoreRange: check(
            "grades_min_less_than_max",
            sql`${table.minScore}
            <
            ${table.maxScore}`
        ),
    })
);

export const gradesRelations = relations(grades, ({one}) => ({
    organization: one(organization, {
        fields: [grades.organizationId],
        references: [organization.id],
    }),
}));