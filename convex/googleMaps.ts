import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

export const searchLocalBusinesses = action({
  args: {
    query: v.string(),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      throw new Error("GOOGLE_MAPS_API_KEY environment variable not set. Please set it in Convex dashboard.");
    }

    // append Cape Town context if not already there to enforce local search based on team goals
    const searchQuery = args.query.toLowerCase().includes("cape town") 
      ? args.query 
      : `${args.query} in Cape Town, South Africa`;

    const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&key=${apiKey}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Google Places API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      throw new Error(`Google Places API returned status: ${data.status}`);
    }

    const results = data.results || [];
    const candidates = [];
    
    // Process up to 10 results to avoid rate limit issues in dev
    for (const place of results.slice(0, 10)) {
      const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=name,formatted_address,website,formatted_phone_number,geometry&key=${apiKey}`;
      const detailsRes = await fetch(detailsUrl);
      const detailsData = await detailsRes.json();
      
      if (detailsData.status === "OK") {
        const d = detailsData.result;
        const hasWebsite = !!d.website;
        
        if (!hasWebsite) {
          const businessData = {
            name: d.name,
            address: d.formatted_address || place.formatted_address || "",
            placeId: place.place_id,
            hasWebsite: false,
            status: "candidate",
            contactPhone: d.formatted_phone_number,
            location: d.geometry?.location ? {
              lat: d.geometry.location.lat,
              lng: d.geometry.location.lng
            } : undefined
          };
          
          await ctx.runMutation(api.businesses.addBusiness, businessData);
          candidates.push(businessData);
        }
      }
    }
    
    return candidates;
  }
});