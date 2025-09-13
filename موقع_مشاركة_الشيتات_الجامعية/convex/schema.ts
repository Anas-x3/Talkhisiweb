import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  subjects: defineTable({
    name: v.string(),
    code: v.string(),
    year: v.number(),
    semester: v.number(),
    department: v.string(),
  }).index("by_department", ["department"])
    .index("by_year", ["year"])
    .index("by_code", ["code"]),

  sheets: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    subjectId: v.id("subjects"),
    uploaderId: v.id("users"),
    fileId: v.id("_storage"),
    fileName: v.string(),
    fileSize: v.number(),
    downloads: v.number(),
    rating: v.number(),
    ratingCount: v.number(),
    tags: v.array(v.string()),
    isApproved: v.boolean(),
  }).index("by_subject", ["subjectId"])
    .index("by_uploader", ["uploaderId"])
    .index("by_rating", ["rating"])
    .index("by_downloads", ["downloads"])
    .searchIndex("search_sheets", {
      searchField: "title",
      filterFields: ["subjectId", "isApproved"]
    }),

  ratings: defineTable({
    sheetId: v.id("sheets"),
    userId: v.id("users"),
    rating: v.number(),
    comment: v.optional(v.string()),
  }).index("by_sheet", ["sheetId"])
    .index("by_user", ["userId"])
    .index("by_sheet_user", ["sheetId", "userId"]),

  downloads: defineTable({
    sheetId: v.id("sheets"),
    userId: v.id("users"),
  }).index("by_sheet", ["sheetId"])
    .index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
