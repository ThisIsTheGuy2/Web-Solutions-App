import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  businesses: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    address: v.string(),
    placeId: v.optional(v.string()),
    hasWebsite: v.boolean(),
    status: v.string(), // "candidate", "generated", "published"
    generatedSiteUrl: v.optional(v.string()),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    location: v.optional(v.object({
      lat: v.number(),
      lng: v.number()
    }))
  })
  .index("by_status", ["status"])
  .index("by_hasWebsite", ["hasWebsite"]),
});