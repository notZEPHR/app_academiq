import {index, pgTable, text, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {invitation, organization} from "@/drizzle/schema/auth-schema";
import {userRoles} from "@/drizzle/enums";

export const invitedUser = pgTable("invited_user", {
        id: uuid().defaultRandom().primaryKey(),
        organizationId: text("organization_id")
            .references(() => organization.id, {onDelete: "cascade"})
            .notNull(),
        invitationId: text("invitation_id")
            .references(() => invitation.id, {onDelete: "cascade"})
            .notNull(),
        email: text("email").notNull(),
        userRole: userRoles("user_role").notNull(),
        createdAt: timestamp("created_at")
            .defaultNow()
            .notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull()
    },
    (t) => ({
        uniqueOrgInvId: unique("unique_org_inv_id").on(t.invitationId),
        userRoleIdx: index("user_role_idx").on(
            t.organizationId,
            t.userRole
        ),
        emailOrgIdx: index("email_org_idx").on(
            t.organizationId,
            t.email
        )
    }))