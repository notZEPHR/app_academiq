import {boolean, index, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {user} from "@/drizzle/schema/auth-schema";
import {relations, sql} from "drizzle-orm";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";

export const guardian = pgTable("guardian", {
        id: uuid().defaultRandom().primaryKey(),
        userId: text("user_id")
            .notNull()
            .references(() => user.id, {onDelete: "cascade"}),
        nida: text("nida").notNull(),
        address: text("address").notNull(),
        zipCode: text("zip_code").notNull(),
        region: text("region").notNull(),
        archived: boolean("archived").notNull().default(false),
        archivedAt: timestamp("archived_at"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        guardianNidaIdx: index("guardian_nida_idx")
            .on(t.nida)
            .where(sql`${t.archived}
            = false`),
    }));

export const guardianRelations = relations(guardian, ({many, one}) => ({
    guardianStudents: many(guardianStudent),
    user: one(user, {
        fields: [guardian.userId],
        references: [user.id]
    })
}))