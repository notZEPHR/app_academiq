import {index, pgTable, text, uuid} from "drizzle-orm/pg-core";
import {application} from "@/drizzle/schema/application-schema";
import {relations} from "drizzle-orm";
import {genders, relationships} from "@/drizzle/enums";

export const applicationGuardian = pgTable("application_guardian", {
        id: uuid().primaryKey().defaultRandom(),
        applicationId: uuid("application_id")
            .notNull()
            .references(() => application.id, {onDelete: "cascade"}),
        name: text("name").notNull(),
        email: text("email").notNull(),
        gender: genders().notNull(),
        phone: text("phone").notNull(),
        nida: text("nida").notNull(),
        address: text("address").notNull(),
        region: text("region").notNull(),
        zipCode: text("zip_code").notNull(),
        relationship: relationships("relationship").notNull(),
    },
    (t) => ({
        applicationGuardianAppIndex: index("application_guardian_app_idx").on(
            t.applicationId
        )
    }))

export const applicationGuardianRelations = relations(applicationGuardian, ({one}) => ({
    application: one(application, {
        fields: [applicationGuardian.applicationId],
        references: [application.id]
    })
}))