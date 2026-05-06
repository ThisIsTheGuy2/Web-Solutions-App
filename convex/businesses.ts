import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getCandidates = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("businesses")
      .filter((q) => q.eq(q.field("status"), "candidate"))
      .collect();
  },
});

export const getByStatus = query({
  args: { status: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("businesses")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .collect();
  },
});

export const addBusiness = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    address: v.string(),
    placeId: v.optional(v.string()),
    hasWebsite: v.boolean(),
    status: v.string(),
    contactEmail: v.optional(v.string()),
    contactPhone: v.optional(v.string()),
    location: v.optional(v.object({
      lat: v.number(),
      lng: v.number()
    }))
  },
  handler: async (ctx, args) => {
    if (args.placeId) {
      const existing = await ctx.db
        .query("businesses")
        .filter((q) => q.eq(q.field("placeId"), args.placeId))
        .first();
      if (existing) {
        return existing._id;
      }
    }
    return await ctx.db.insert("businesses", args);
  },
});

export const addMultipleBusinesses = mutation({
  args: {
    businesses: v.array(v.object({
      name: v.string(),
      description: v.optional(v.string()),
      address: v.string(),
      placeId: v.optional(v.string()),
      hasWebsite: v.boolean(),
      status: v.string(),
      contactEmail: v.optional(v.string()),
      contactPhone: v.optional(v.string()),
      location: v.optional(v.object({
        lat: v.number(),
        lng: v.number()
      }))
    }))
  },
  handler: async (ctx, args) => {
    let addedCount = 0;
    for (const b of args.businesses) {
      if (b.placeId) {
        const existing = await ctx.db
          .query("businesses")
          .filter((q) => q.eq(q.field("placeId"), b.placeId))
          .first();
        if (existing) continue;
      }
      await ctx.db.insert("businesses", b);
      addedCount++;
    }
    return addedCount;
  }
});

export const updateBusinessStatus = mutation({
  args: {
    id: v.id("businesses"),
    status: v.string(),
    generatedSiteUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      status: args.status,
      ...(args.generatedSiteUrl !== undefined ? { generatedSiteUrl: args.generatedSiteUrl } : {})
    });
  }
});

export const getBusinessById = query({
  args: { id: v.id("businesses") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});