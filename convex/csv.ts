import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";
import Papa from "papaparse";

export const uploadCSV = action({
  args: {
    csvData: v.string()
  },
  handler: async (ctx, args) => {
    const parsed = Papa.parse(args.csvData, {
      header: true,
      skipEmptyLines: true,
    });
    
    const businesses: Record<string, any>[] = [];
    for (const row of parsed.data as Record<string, string>[]) {
      const hasWebsite = !!row.Website && row.Website.trim() !== "";
      
      if (!hasWebsite) {
         businesses.push({
           name: row.Name || "Unknown",
           address: row.Address || "Unknown",
           contactPhone: row.Phone,
           description: row.Description,
           hasWebsite: false,
           status: "candidate",
         });
      }
    }
    
    if (businesses.length > 0) {
      await ctx.runMutation(api.businesses.addMultipleBusinesses, { businesses });
    }
    
    return businesses.length;
  }
});