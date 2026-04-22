import {index, pgTable, text, timestamp, uuid} from "drizzle-orm/pg-core";
import {organization, user} from "@/drizzle/schema/auth-schema";
import {relations} from "drizzle-orm";
import {guardianStudent} from "@/drizzle/schema/guardian-student-schema";

export const guardian = pgTable("guardian", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, {onDelete: "cascade"}),
        userId: text("user_id")
            .notNull()
            .references(() => user.id, {onDelete: "cascade"}),
        nida: text("nida").notNull(),
        address: text("address").notNull(),
        zipCode: text("zip_code"),
        region: text("region"),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        guardianOrg: index("guardian_org_idx").on(t.organizationId),
        guardianOrgNidaIdx: index("guardian_org_nida_idx").on(
            t.organizationId,
            t.nida
        ),
    }));

export const guardianRelations = relations(guardian, ({many, one}) => ({
    guardianStudents: many(guardianStudent),
    user: one(user, {
        fields: [guardian.userId],
        references: [user.id]
    })
}))