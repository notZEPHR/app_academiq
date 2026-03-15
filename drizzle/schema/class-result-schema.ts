import {index, pgTable, timestamp, unique, uuid} from "drizzle-orm/pg-core";
import {result} from "@/drizzle/schema/result-schema";
import {classes} from "@/drizzle/schema/class-schema";

export const classResult = pgTable("class_result", {
        id: uuid().primaryKey().defaultRandom(),
        resultId: uuid("result_id")
            .notNull()
            .references(() => result.id, {onDelete: "cascade"}),
        classId: uuid("class_id")
            .notNull()
            .references(() => classes.id, {onDelete: "cascade"}),
        createdAt: timestamp("created_at").defaultNow().notNull(),
        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (t) => ({
        uniqueClassResult: unique("unique_class_result").on(
            t.classId,
            t.resultId
        ),
        classResultResultIdx: index("class_result_result_idx").on(t.resultId),
        classResultClassIdx: index("class_result_class_idx").on(t.classId),
    }))