import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

function generateHTML(business: Record<string, any>, apiKey: string) {
  const mapEmbedUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(business.address)}`;
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${business.name}</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; color: #333; }
    header { background-color: #2c3e50; color: #fff; padding: 2rem; text-align: center; }
    h1 { margin: 0; font-size: 2.5rem; }
    .container { max-width: 800px; margin: 2rem auto; padding: 0 1rem; }
    .contact-info { background: #ecf0f1; padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem; }
    .contact-info p { margin: 0.5rem 0; font-size: 1.1rem; }
    .description { line-height: 1.6; font-size: 1.1rem; margin-bottom: 2rem; }
    .map-container { position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    .map-container iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0; }
    footer { text-align: center; padding: 2rem; background: #2c3e50; color: #fff; margin-top: 2rem; }
  </style>
</head>
<body>
  <header>
    <h1>${business.name}</h1>
  </header>
  
  <div class="container">
    ${business.description ? `<div class="description"><p>${business.description}</p></div>` : ''}
    
    <div class="contact-info">
      <h3>Contact Us</h3>
      <p><strong>Address:</strong> ${business.address}</p>
      ${business.contactPhone ? `<p><strong>Phone:</strong> ${business.contactPhone}</p>` : ''}
      ${business.contactEmail ? `<p><strong>Email:</strong> ${business.contactEmail}</p>` : ''}
    </div>

    <h3>Our Location</h3>
    <div class="map-container">
      <iframe
        width="600"
        height="450"
        style="border:0"
        loading="lazy"
        allowfullscreen
        referrerpolicy="no-referrer-when-downgrade"
        src="${mapEmbedUrl}">
      </iframe>
    </div>
  </div>

  <footer>
    <p>&copy; ${new Date().getFullYear()} ${business.name}. All rights reserved.</p>
  </footer>
</body>
</html>`;
}

export const generateAndPushWebsite = action({
  args: {
    businessId: v.id("businesses"),
  },
  handler: async (ctx, args) => {
    // 1. Fetch business
    const business = await ctx.runQuery(api.businesses.getBusinessById, { id: args.businessId });
    if (!business) throw new Error("Business not found");

    const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!googleMapsApiKey) throw new Error("GOOGLE_MAPS_API_KEY not set");

    // 2. Generate HTML
    const htmlContent = generateHTML(business, googleMapsApiKey);

    // 3. Push to GitHub
    const githubToken = process.env.GITHUB_TOKEN;
    const githubOwner = process.env.GITHUB_OWNER || "example-owner";
    const githubRepo = process.env.GITHUB_REPO || "example-repo";
    
    if (!githubToken) throw new Error("GITHUB_TOKEN not set");

    // Format folder name based on business name
    const folderName = business.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const path = `sites/${folderName}/index.html`;

    const url = `https://api.github.com/repos/${githubOwner}/${githubRepo}/contents/${path}`;
    
    // Check if file already exists to get its sha (required for update)
    let sha;
    try {
      const getRes = await fetch(url, {
        headers: {
          "Authorization": `Bearer ${githubToken}`,
          "User-Agent": "Convex-App"
        }
      });
      if (getRes.ok) {
        const data = await getRes.json();
        sha = data.sha;
      }
    } catch (e) {
      // Ignore if not found
    }

    const contentBase64 = Buffer.from(htmlContent).toString('base64');
    
    const putRes = await fetch(url, {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${githubToken}`,
        "Content-Type": "application/json",
        "User-Agent": "Convex-App"
      },
      body: JSON.stringify({
        message: `Generate website for ${business.name}`,
        content: contentBase64,
        ...(sha ? { sha } : {})
      })
    });

    if (!putRes.ok) {
      const err = await putRes.text();
      throw new Error(`GitHub API Error: ${putRes.status} ${err}`);
    }

    const githubData = await putRes.json();
    const generatedSiteUrl = githubData.content.html_url;

    // 4. Update status in database
    await ctx.runMutation(api.businesses.updateBusinessStatus, {
      id: args.businessId,
      status: "generated",
      generatedSiteUrl
    });

    return { success: true, url: generatedSiteUrl };
  }
});